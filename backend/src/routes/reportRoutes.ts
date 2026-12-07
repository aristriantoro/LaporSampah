import { Router } from 'express';
import { updateReportStatus } from '../controllers/adminController';
import {
  getPublicReportDetail,
  getPublicReports,
  streamReportPhoto,
  submitReport,
} from '../controllers/reportController';
import { authenticateOptional, requireAdmin, requireAuth } from '../middleware/auth';
import { reportDailyRateLimiter, reportHourlyRateLimiter } from '../middleware/rateLimit';
import { uploadPhotoMiddleware } from '../middleware/upload';

const router = Router();

router.get('/', getPublicReports);
router.get('/:id/photo', authenticateOptional, streamReportPhoto);
router.get('/:id', authenticateOptional, getPublicReportDetail);
router.post(
  '/',
  requireAuth,
  reportHourlyRateLimiter,
  reportDailyRateLimiter,
  uploadPhotoMiddleware,
  submitReport
);
// Sesuai spesifikasi API: PATCH /api/reports/:id/status (khusus admin)
router.patch('/:id/status', requireAdmin, updateReportStatus);

export default router;
