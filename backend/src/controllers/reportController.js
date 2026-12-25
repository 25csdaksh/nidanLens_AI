import { MedicalReport } from '../models/MedicalReport.js';
import { Analysis } from '../models/Analysis.js';
import { savePrivateFile, readPrivateFile, deletePrivateFile } from '../services/storageService.js';
import { analyzeReportWithAIService } from '../services/aiClient.js';
import { checkAndIncrementUsage } from '../services/billingService.js';
import { validateFileSignature, computeFileHash, sanitizeFilename } from '../utils/fileValidation.js';
import { compareReportParameters } from '../utils/reportComparison.js';

async function processReportInBackground(reportId, fileBuffer, filename, mimeType, userId, requestId = 'bg') {
  const startMs = Date.now();
  try {
    await MedicalReport.findByIdAndUpdate(reportId, { processingStatus: 'processing' });
    console.log(JSON.stringify({ level: 'info', event: 'report.processing_started', requestId, reportId }));

    const aiStart = Date.now();
    const aiResult = await analyzeReportWithAIService(fileBuffer, filename, mimeType);
    const aiDurationMs = Date.now() - aiStart;
    const parameters = aiResult.parameters || [];
    const status = aiResult.needs_review ? 'needs_review' : 'completed';

    await MedicalReport.findByIdAndUpdate(reportId, {
      extractedParameters: parameters,
      extractionWarnings: (aiResult.warnings || []).filter(Boolean),
      processingStatus: status,
    });

    await Analysis.findOneAndUpdate(
      { reportId, userId },
      {
        reportId,
        userId,
        validatedParameters: parameters,
        explanations: aiResult.explanations || [],
        confidence: aiResult.confidence ?? 0.85,
        isMock: Boolean(aiResult.is_mock),
      },
      { upsert: true, new: true }
    );

    console.log(
      JSON.stringify({
        level: 'info',
        event: 'report.processing_completed',
        requestId,
        reportId,
        status,
        parameterCount: parameters.length,
        aiDurationMs,
        totalDurationMs: Date.now() - startMs,
      })
    );
  } catch (err) {
    console.error(
      JSON.stringify({
        level: 'error',
        event: 'report.processing_failed',
        requestId,
        reportId,
        status: err.status || 500,
        error: err.message,
        totalDurationMs: Date.now() - startMs,
      })
    );
    await MedicalReport.findByIdAndUpdate(reportId, {
      processingStatus: 'failed',
      extractionWarnings: [err.message || 'Processing failed; please retry or review manually.'],
    });
  }
}

export async function uploadReport(req, res, next) {
  let storageKey = null;
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No report file uploaded' });
    }

    if (!validateFileSignature(req.file.buffer, req.file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: 'File content does not match the declared file type.',
      });
    }

    const fileHash = computeFileHash(req.file.buffer);
    const existing = await MedicalReport.findOne({ userId: req.user._id, fileHash });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'This exact report has already been uploaded.',
        data: { report: existing },
      });
    }

    const quota = await checkAndIncrementUsage(req.user._id, 'reportsThisMonth');
    if (!quota.allowed) {
      return res.status(429).json({
        success: false,
        message: `Monthly report limit (${quota.limit}) reached for your ${quota.plan} plan.`,
      });
    }

    const safeName = sanitizeFilename(req.file.originalname);
    storageKey = await savePrivateFile(req.file.buffer, safeName);

    const report = await MedicalReport.create({
      userId: req.user._id,
      originalFilename: safeName,
      storageKey,
      fileHash,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      processingStatus: 'queued',
    });

    // Trigger asynchronous processing without blocking the upload response
    setImmediate(() => {
      processReportInBackground(report._id, req.file.buffer, safeName, req.file.mimetype, req.user._id, req.requestId);
    });

    const sanitizedReport = report.toObject();
    delete sanitizedReport.storageKey;

    res.status(202).json({ success: true, data: { report: sanitizedReport } });
  } catch (err) {
    if (storageKey) {
      await deletePrivateFile(storageKey);
    }
    next(err);
  }
}

export async function listReports(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const search = (req.query.search || '').trim();
    const status = (req.query.status || '').trim();

    const query = { userId: req.user._id };
    if (status) {
      query.processingStatus = status;
    }
    if (search) {
      query.$or = [
        { originalFilename: { $regex: search, $options: 'i' } },
        { reportType: { $regex: search, $options: 'i' } },
      ];
    }

    const sortOrder = req.query.sort === 'oldest' ? 1 : -1;

    const [reports, total] = await Promise.all([
      MedicalReport.find(query)
        .sort({ createdAt: sortOrder })
        .skip((page - 1) * limit)
        .limit(limit),
      MedicalReport.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: {
        reports,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getReport(req, res, next) {
  try {
    const report = await MedicalReport.findOne({ _id: req.params.id, userId: req.user._id });
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }
    res.json({ success: true, data: { report } });
  } catch (err) {
    next(err);
  }
}

export async function getReportStatus(req, res, next) {
  try {
    const report = await MedicalReport.findOne({ _id: req.params.id, userId: req.user._id }).select(
      'processingStatus extractionWarnings updatedAt'
    );
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }
    res.json({ success: true, data: { status: report.processingStatus, warnings: report.extractionWarnings } });
  } catch (err) {
    next(err);
  }
}

export async function getReportAnalysis(req, res, next) {
  try {
    const report = await MedicalReport.findOne({ _id: req.params.id, userId: req.user._id }).select(
      'processingStatus extractionWarnings'
    );
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    const analysis = await Analysis.findOne({ reportId: req.params.id, userId: req.user._id });
    if (!analysis) {
      return res.status(200).json({
        success: true,
        data: {
          analysis: null,
          status: report.processingStatus,
          warnings: report.extractionWarnings || [],
        },
      });
    }
    res.json({ success: true, data: { analysis } });
  } catch (err) {
    next(err);
  }
}

export async function verifyExtraction(req, res, next) {
  try {
    const { parameters } = req.body;
    if (!Array.isArray(parameters)) {
      return res.status(400).json({ success: false, message: 'Parameters array is required' });
    }

    const report = await MedicalReport.findOne({ _id: req.params.id, userId: req.user._id });
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    report.extractedParameters = parameters.map((p) => ({
      ...p,
      verificationStatus: p.verificationStatus === 'corrected' ? 'corrected' : 'verified',
    }));
    report.processingStatus = 'completed';
    await report.save();

    res.json({ success: true, data: { report } });
  } catch (err) {
    next(err);
  }
}

export async function renameReport(req, res, next) {
  try {
    const { title } = req.body;
    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Valid title is required' });
    }
    const report = await MedicalReport.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { originalFilename: sanitizeFilename(title.trim()) },
      { new: true }
    );
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }
    res.json({ success: true, data: { report } });
  } catch (err) {
    next(err);
  }
}

export async function compareReports(req, res, next) {
  try {
    const { reportA, reportB } = req.query;
    if (!reportA || !reportB) {
      return res.status(400).json({ success: false, message: 'Both reportA and reportB IDs are required' });
    }
    const [docA, docB] = await Promise.all([
      MedicalReport.findOne({ _id: reportA, userId: req.user._id }),
      MedicalReport.findOne({ _id: reportB, userId: req.user._id }),
    ]);
    if (!docA || !docB) {
      return res.status(404).json({ success: false, message: 'One or both reports not found' });
    }
    const comparison = compareReportParameters(docA.extractedParameters, docB.extractedParameters);
    res.json({
      success: true,
      data: {
        reportA: { id: docA._id, title: docA.originalFilename, date: docA.reportDate || docA.createdAt },
        reportB: { id: docB._id, title: docB.originalFilename, date: docB.reportDate || docB.createdAt },
        comparison,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function retryReportProcessing(req, res, next) {
  try {
    const report = await MedicalReport.findOne({ _id: req.params.id, userId: req.user._id }).select('+storageKey');
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }
    if (['queued', 'processing'].includes(report.processingStatus)) {
      return res.status(409).json({ success: false, message: 'Report is already processing' });
    }

    const buffer = await readPrivateFile(report.storageKey);
    report.processingStatus = 'queued';
    report.extractionWarnings = [];
    await report.save();

    setImmediate(() => {
      processReportInBackground(report._id, buffer, report.originalFilename, report.mimeType, req.user._id, req.requestId);
    });

    res.json({ success: true, data: { status: 'queued' } });
  } catch (err) {
    next(err);
  }
}

export async function deleteReport(req, res, next) {
  try {
    const report = await MedicalReport.findOneAndDelete({ _id: req.params.id, userId: req.user._id }).select('+storageKey');
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }
    if (report.storageKey) {
      await deletePrivateFile(report.storageKey);
    }
    await Analysis.deleteMany({ reportId: report._id, userId: req.user._id });
    res.json({ success: true, message: 'Report deleted' });
  } catch (err) {
    next(err);
  }
}
