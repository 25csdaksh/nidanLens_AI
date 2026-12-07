import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  getPlans,
  getMyBilling,
  createCheckoutOrder,
  handleWebhook,
  cancelSubscription,
} from '../controllers/billingController.js';

const router = Router();

router.get('/plans', getPlans);
router.post('/webhook', handleWebhook);

router.get('/me', requireAuth, getMyBilling);
router.post('/create-order', requireAuth, createCheckoutOrder);
router.post('/cancel', requireAuth, cancelSubscription);

export default router;
