import { MedicalReport } from '../models/MedicalReport.js';
import { Analysis } from '../models/Analysis.js';
import { savePrivateFile, deletePrivateFile } from '../services/storageService.js';
import { analyzeReportWithAIService } from '../services/aiClient.js';

export async function uploadReport(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No report file uploaded' });
    }

    const storageKey = await savePrivateFile(req.file.buffer, req.file.originalname);

    const report = await MedicalReport.create({
      userId: req.user._id,
      originalFilename: req.file.originalname,
      storageKey,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      processingStatus: 'processing',
    });

    try {
      const aiResult = await analyzeReportWithAIService(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype
      );

      report.extractedParameters = aiResult.parameters || [];
      report.extractionWarnings = aiResult.warnings || [];
      report.processingStatus = aiResult.needs_review ? 'needs_review' : 'completed';
      await report.save();

      await Analysis.create({
        reportId: report._id,
        userId: req.user._id,
        validatedParameters: aiResult.parameters || [],
        explanations: aiResult.explanations || [],
        confidence: aiResult.confidence ?? 0.85,
        isMock: Boolean(aiResult.is_mock),
      });
    } catch {
      report.processingStatus = 'needs_review';
      report.extractionWarnings = ['AI service unavailable; manual review required.'];
      await report.save();
    }

    res.status(201).json({ success: true, data: { report } });
  } catch (err) {
    next(err);
  }
}

export async function listReports(req, res, next) {
  try {
    const reports = await MedicalReport.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: { reports } });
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

export async function getReportAnalysis(req, res, next) {
  try {
    const analysis = await Analysis.findOne({ reportId: req.params.id, userId: req.user._id });
    if (!analysis) {
      return res.status(404).json({ success: false, message: 'Analysis not found' });
    }
    res.json({ success: true, data: { analysis } });
  } catch (err) {
    next(err);
  }
}

export async function deleteReport(req, res, next) {
  try {
    const report = await MedicalReport.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }
    await deletePrivateFile(report.storageKey);
    await Analysis.deleteMany({ reportId: report._id, userId: req.user._id });
    res.json({ success: true, message: 'Report deleted' });
  } catch (err) {
    next(err);
  }
}
