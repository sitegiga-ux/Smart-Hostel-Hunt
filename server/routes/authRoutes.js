// server/routes/authRoutes.js
import express from 'express';
import { 
  register, 
  login, 
  getMe, 
  verifyEmail,           // 👈 Added
  resendVerificationEmail, // 👈 Added
  logout // 👈 New
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);

// 👇 NEW: Email verification routes
router.post('/verify-email', verifyEmail);
router.post('/resend-verification', resendVerificationEmail);

export default router;