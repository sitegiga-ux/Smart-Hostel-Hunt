// server/routes/aiRoutes.js
import express from 'express';
import { protect } from '../middleware/auth.js';
import {
  chat,
  getRecommendations,
  aiSearch,
} from '../controllers/aiController.js';

const router = express.Router();

router.post('/chat', protect, chat);
router.post('/recommendations', protect, getRecommendations);
router.post('/search', protect, aiSearch);

export default router;
