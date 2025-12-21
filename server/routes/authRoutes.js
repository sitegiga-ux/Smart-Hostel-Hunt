import express from 'express';
import { register, login, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register); // FR01 [file:102]
router.post('/login', login);       // FR02 [file:102]
router.get('/me', protect, getMe);

export default router;
