// server/routes/reviewRoutes.js
import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  createReview,
  getReviewsByHostel,
  getMyReviews,
  updateReview,
  deleteReview,
} from '../controllers/reviewController.js';

const router = express.Router();

// Public routes
router.get('/hostel/:hostelId', getReviewsByHostel);

// Student routes (must come before generic routes)
router.post('/', protect, authorize('student'), createReview);
router.get('/my', protect, authorize('student'), getMyReviews);
router.put('/:reviewId', protect, authorize('student'), updateReview);

// Admin routes
router.delete('/:reviewId', protect, authorize('admin'), deleteReview);

export default router;
