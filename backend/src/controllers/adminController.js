import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { MedicalReport } from '../models/MedicalReport.js';
import { Feedback } from '../models/Feedback.js';
import { AuditLog } from '../models/AuditLog.js';
import { env } from '../config/env.js';

async function recordAudit(req, action, targetId = null, metadata = {}) {
  await AuditLog.create({
    actorId: req.user._id,
    action,
    targetId: targetId ? String(targetId) : undefined,
    requestId: req.requestId,
    metadata,
  });
}

export async function getOverview(_req, res, next) {
  try {
    const [totalUsers, totalReports, completedReports, failedReports, totalFeedback] = await Promise.all([
      User.countDocuments(),
      MedicalReport.countDocuments(),
      MedicalReport.countDocuments({ processingStatus: 'completed' }),
      MedicalReport.countDocuments({ processingStatus: 'failed' }),
      Feedback.countDocuments(),
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalReports,
        completedReports,
        failedReports,
        totalFeedback,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function listUsers(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const search = (req.query.search || '').trim();

    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .select('name email role isActive createdAt')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: { users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateUserStatus(req, res, next) {
  try {
    const { isActive } = req.body;
    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isActive boolean is required' });
    }
    if (String(req.params.id) === String(req.user._id) && !isActive) {
      return res.status(400).json({ success: false, message: 'Administrators cannot disable their own account' });
    }

    const target = await User.findById(req.params.id).select('role isActive');
    if (!target) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    if (target.role === 'admin' && !isActive) {
      const activeAdmins = await User.countDocuments({ role: 'admin', isActive: { $ne: false } });
      if (activeAdmins <= 1) {
        return res.status(400).json({ success: false, message: 'Cannot disable the last active administrator' });
      }
    }

    target.isActive = isActive;
    await target.save();
    await recordAudit(req, isActive ? 'admin.user_reactivated' : 'admin.user_disabled', target._id);

    res.json({ success: true, data: { user: { id: target._id, isActive: target.isActive } } });
  } catch (err) {
    next(err);
  }
}

export async function listFeedback(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const status = (req.query.status || '').trim();
    const query = status ? { status } : {};

    const [items, total] = await Promise.all([
      Feedback.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Feedback.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: { feedback: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } },
    });
  } catch (err) {
    next(err);
  }
}

export async function reviewFeedback(req, res, next) {
  try {
    const { status = 'reviewed', internalNote } = req.body;
    const item = await Feedback.findByIdAndUpdate(
      req.params.id,
      { status, ...(internalNote !== undefined ? { internalNote } : {}) },
      { new: true }
    );
    if (!item) {
      return res.status(404).json({ success: false, message: 'Feedback not found' });
    }
    await recordAudit(req, 'admin.feedback_reviewed', item._id, { status });
    res.json({ success: true, data: { feedback: item } });
  } catch (err) {
    next(err);
  }
}

export async function listAuditLogs(req, res, next) {
  try {
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(limit);
    res.json({ success: true, data: { logs } });
  } catch (err) {
    next(err);
  }
}

export async function getSystemHealth(_req, res) {
  let aiStatus = 'unreachable';
  try {
    const resp = await fetch(`${env.aiServiceUrl}/health`, { signal: AbortSignal.timeout(3000) });
    if (resp.ok) aiStatus = 'ok';
  } catch {
    aiStatus = 'unreachable';
  }

  res.json({
    success: true,
    data: {
      backend: 'ok',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      aiService: aiStatus,
      storageProvider: env.storageProvider,
    },
  });
}
