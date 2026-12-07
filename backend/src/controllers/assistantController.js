import { chatWithAIService } from '../services/aiClient.js';
import { MedicalReport } from '../models/MedicalReport.js';
import { Conversation } from '../models/Conversation.js';

export async function chat(req, res, next) {
  try {
    const { message, reportId, language = 'English', conversationId } = req.body;
    if (!message || typeof message !== 'string' || message.length > 1000) {
      return res.status(400).json({ success: false, message: 'Valid message (max 1000 chars) is required' });
    }

    const context = {};
    if (reportId) {
      const report = await MedicalReport.findOne({ _id: reportId, userId: req.user._id });
      if (!report) {
        return res.status(404).json({ success: false, message: 'Referenced report not found' });
      }
      context.parameters = (report.extractedParameters || []).map((p) => ({
        name: p.canonicalName,
        value: p.value,
        unit: p.unit,
        referenceRange: p.referenceRange,
        status: p.status,
      }));
    }

    let conversation = null;
    if (conversationId) {
      conversation = await Conversation.findOne({ _id: conversationId, userId: req.user._id });
    }
    if (!conversation) {
      conversation = new Conversation({ userId: req.user._id, reportId: reportId || undefined, messages: [] });
    }

    if (conversation.messages.length > 0) {
      context.history = conversation.messages.slice(-6).map((m) => ({
        role: m.role,
        content: m.content,
      }));
    }

    const aiRes = await chatWithAIService(message, context, language);

    conversation.messages.push({ role: 'user', content: message });
    conversation.messages.push({ role: 'assistant', content: aiRes.reply });
    await conversation.save();

    res.json({
      success: true,
      data: {
        reply: aiRes.reply,
        isMock: Boolean(aiRes.is_mock),
        conversationId: conversation._id,
      },
    });
  } catch (err) {
    next(err);
  }
}
