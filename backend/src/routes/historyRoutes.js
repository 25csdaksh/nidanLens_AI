import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getHistory, getParameterTrend } from '../controllers/historyController.js';

const router = Router();
router.use(requireAuth);

router.get('/', getHistory);
router.get('/:parameter', getParameterTrend);

export default router;
