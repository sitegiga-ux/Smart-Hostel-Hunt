// server/routes/bookingRoutes.js
import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  createBooking,
  getMyBookings,
  getOwnerBookings,
  updateBookingStatus,
  submitPayment,
  updatePaymentStatus
} from '../controllers/bookingController.js';

const router = express.Router();

// Student routes
router.post('/', protect, authorize('student'), createBooking);
router.get('/me', protect, authorize('student'), getMyBookings);
router.post('/:bookingId/payment', protect, authorize('student'), submitPayment);

// Owner routes
router.get('/owner', protect, authorize('owner'), getOwnerBookings);
router.put('/:bookingId/status', protect, authorize('owner'), updateBookingStatus);
router.put('/:bookingId/payment/status', protect, authorize('owner'), updatePaymentStatus);

export default router;