import { Router } from 'express';
import {
  deleteReport,
  getAdminReportDetail,
  getAdminReports,
  verifyReport,
} from '../controllers/adminController';
import { requireAdmin } from '../middleware/auth';

const router = Router();

router.use(requireAdmin);
router.get('/reports', getAdminReports);
router.get('/reports/:id', getAdminReportDetail);
router.patch('/reports/:id/verify', verifyReport);
router.delete('/reports/:id', deleteReport);

export default router;
