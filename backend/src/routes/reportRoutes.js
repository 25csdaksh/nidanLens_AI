import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth.js';
import { env } from '../config/env.js';
import {
  uploadReport,
  listReports,
  getReport,
  getReportStatus,
  getReportAnalysis,
  verifyExtraction,
  renameReport,
  compareReports,
  retryReportProcessing,
  deleteReport,
} from '../controllers/reportController.js';

const ALLOWED_MIMES = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.maxFileSizeMb * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIMES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(Object.assign(new Error('Unsupported file type. Only PDF, JPG, PNG allowed.'), { status: 400 }));
    }
  },
});

const router = Router();
router.use(requireAuth);

router.post('/upload', upload.single('report'), uploadReport);
router.get('/', listReports);
router.get('/compare', compareReports);
router.get('/:id', getReport);
router.patch('/:id', renameReport);
router.get('/:id/status', getReportStatus);
router.get('/:id/analysis', getReportAnalysis);
router.post('/:id/verify-extraction', verifyExtraction);
router.post('/:id/retry', retryReportProcessing);
router.delete('/:id', deleteReport);

export default router;
