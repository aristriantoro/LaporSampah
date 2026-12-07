import { Router } from 'express';
import { getCsrf, getMe, login, logout, register } from '../controllers/authController';
import { authenticateOptional } from '../middleware/auth';
import { loginRateLimiter, registerRateLimiter } from '../middleware/rateLimit';

const router = Router();

router.get('/csrf', getCsrf);
router.get('/me', authenticateOptional, getMe);
router.post('/register', registerRateLimiter, register);
router.post('/login', loginRateLimiter, login);
router.post('/logout', logout);

export default router;
