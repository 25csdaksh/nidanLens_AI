import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getProfile, updateProfile, exportUserData, deleteAccount } from '../controllers/userController.js';

const router = Router();
router.use(requireAuth);

router.get('/profile', getProfile);
router.patch('/profile', updateProfile);
router.get('/export', exportUserData);
router.delete('/account', deleteAccount);

export default router;
