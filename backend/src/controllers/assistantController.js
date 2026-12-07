import { chatWithAIService } from '../services/aiClient.js';

export async function chat(req, res, next) {
  try {
    const { message } = req.body;
    if (!message || typeof message !== 'string' || message.length > 1000) {
      return res.status(400).json({ success: false, message: 'Valid message (max 1000 chars) is required' });
    }

    const aiRes = await chatWithAIService(message);
    res.json({
      success: true,
      data: {
        reply: aiRes.reply,
        isMock: Boolean(aiRes.is_mock),
      },
    });
  } catch (err) {
    next(err);
  }
}
