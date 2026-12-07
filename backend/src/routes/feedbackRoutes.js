import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { requireAuth } from '../middleware/auth.js';
import { submitFeedback } from '../controllers/feedbackController.js';

const feedbackLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many feedback submissions. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const router = Router();
router.use(requireAuth);

router.post('/', feedbackLimiter, submitFeedback);

export default router;
