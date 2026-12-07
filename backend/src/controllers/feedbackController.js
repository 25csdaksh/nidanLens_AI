import { Feedback } from '../models/Feedback.js';

export async function submitFeedback(req, res, next) {
  try {
    const { rating, category = 'worked_well', comment } = req.body;
    const numRating = Number(rating);
    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be an integer between 1 and 5.' });
    }
    if (!comment || typeof comment !== 'string' || !comment.trim() || comment.trim().length > 1000) {
      return res.status(400).json({ success: false, message: 'Feedback comment (1-1000 chars) is required.' });
    }

    const feedback = await Feedback.create({
      userId: req.user._id,
      rating: numRating,
      category,
      comment: comment.trim(),
    });

    res.status(201).json({
      success: true,
      data: { feedback: { id: feedback._id, rating: feedback.rating, category: feedback.category } },
    });
  } catch (err) {
    next(err);
  }
}
