import { MedicalReport } from '../models/MedicalReport.js';

export async function getHistory(req, res, next) {
  try {
    const reports = await MedicalReport.find({
      userId: req.user._id,
      processingStatus: { $in: ['completed', 'needs_review'] },
    })
      .sort({ createdAt: -1 })
      .limit(50);

    const parameterSet = new Set();
    for (const r of reports) {
      for (const p of r.extractedParameters || []) {
        if (p.canonicalName) parameterSet.add(p.canonicalName);
      }
    }

    res.json({
      success: true,
      data: {
        reports,
        availableParameters: Array.from(parameterSet).sort(),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getParameterTrend(req, res, next) {
  try {
    const targetParam = decodeURIComponent(req.params.parameter || '').trim();
    if (!targetParam) {
      return res.status(400).json({ success: false, message: 'Parameter name is required' });
    }

    const reports = await MedicalReport.find({
      userId: req.user._id,
      'extractedParameters.canonicalName': targetParam,
    }).sort({ createdAt: 1 });

    const points = [];
    let baselineUnit = null;
    let unitConflict = false;

    for (const r of reports) {
      const match = (r.extractedParameters || []).find((p) => p.canonicalName === targetParam);
      if (!match || typeof match.numericValue !== 'number') continue;

      if (!baselineUnit && match.unit) {
        baselineUnit = match.unit;
      } else if (baselineUnit && match.unit && match.unit !== baselineUnit) {
        unitConflict = true;
        continue;
      }

      points.push({
        reportId: r._id,
        date: r.reportDate || r.createdAt,
        value: match.numericValue,
        unit: match.unit || '',
        referenceRange: match.referenceRange || null,
        status: match.status,
      });
    }

    res.json({
      success: true,
      data: {
        parameter: targetParam,
        unit: baselineUnit,
        unitConflict,
        points,
      },
    });
  } catch (err) {
    next(err);
  }
}
