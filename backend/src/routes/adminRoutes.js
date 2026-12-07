import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import {
  getOverview,
  listUsers,
  updateUserStatus,
  listFeedback,
  reviewFeedback,
  listAuditLogs,
  getSystemHealth,
} from '../controllers/adminController.js';

const router = Router();
router.use(requireAuth, requireAdmin);

router.get('/overview', getOverview);
router.get('/users', listUsers);
router.patch('/users/:id/status', updateUserStatus);
router.get('/feedback', listFeedback);
router.patch('/feedback/:id', reviewFeedback);
router.get('/audit-logs', listAuditLogs);
router.get('/health', getSystemHealth);

export default router;
