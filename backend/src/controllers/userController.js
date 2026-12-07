import { User } from '../models/User.js';
import { MedicalReport } from '../models/MedicalReport.js';
import { Analysis } from '../models/Analysis.js';
import { Conversation } from '../models/Conversation.js';
import { deletePrivateFile } from '../services/storageService.js';

export function getProfile(req, res) {
  res.json({ success: true, data: { user: req.user } });
}

export async function updateProfile(req, res, next) {
  try {
    const { name, profile, preferences } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (profile) updates.profile = profile;
    if (preferences) updates.preferences = preferences;

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-passwordHash');
    res.json({ success: true, data: { user } });
  } catch (err) {
    next(err);
  }
}

export async function exportUserData(req, res, next) {
  try {
    const [reports, conversations] = await Promise.all([
      MedicalReport.find({ userId: req.user._id }).sort({ createdAt: -1 }),
      Conversation.find({ userId: req.user._id }).sort({ createdAt: -1 }),
    ]);
    res.json({
      success: true,
      data: {
        exportedAt: new Date().toISOString(),
        user: req.user,
        reports,
        conversations,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteAccount(req, res, next) {
  try {
    const reports = await MedicalReport.find({ userId: req.user._id });
    await Promise.all(reports.map((r) => deletePrivateFile(r.storageKey)));
    await MedicalReport.deleteMany({ userId: req.user._id });
    await Analysis.deleteMany({ userId: req.user._id });
    await Conversation.deleteMany({ userId: req.user._id });
    await User.findByIdAndDelete(req.user._id);
    res.clearCookie('nidan_token');
    res.json({ success: true, message: 'Account and all associated data deleted' });
  } catch (err) {
    next(err);
  }
}
