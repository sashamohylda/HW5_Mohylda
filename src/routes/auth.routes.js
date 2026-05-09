import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import authenticate from '../middleware/auth.middleware.js';
import { validateRegisterBody, validateLoginBody } from '../validators/auth.validator.js';
import { register, login, refresh, logout, me } from '../controllers/auth.controller.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/register', authLimiter, validateRegisterBody, register);
router.post('/login', authLimiter, validateLoginBody, login);
router.post('/refresh', authLimiter, refresh);
router.post('/logout', authenticate, logout);
router.get('/me', authenticate, me);

export default router;
