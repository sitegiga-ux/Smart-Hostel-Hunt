// server/routes/bookingRoutes.js
import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { uploadSingle } from '../middleware/upload.js';
import {
  createBooking,
  getMyBookings,
  getOwnerBookings,
  updateBookingStatus,
  submitPayment,
  updatePaymentStatus,
  cancelBooking,
  getBookingDetails
} from '../controllers/bookingController.js';

const router = express.Router();

// Student routes
router.post('/', protect, authorize('student'), createBooking);
router.get('/my', protect, authorize('student'), getMyBookings);

// Owner routes (must come before /:bookingId routes to avoid conflict)
router.get('/owner', protect, authorize('owner'), getOwnerBookings);

// Booking details and cancel
router.get('/:bookingId', protect, getBookingDetails);
router.delete('/:bookingId', protect, authorize('student'), cancelBooking);

// Booking status and payment routes
router.put('/:bookingId/status', protect, authorize('owner'), updateBookingStatus);
router.post(
  '/:bookingId/payment',
  protect,
  authorize('student'),
  uploadSingle('paymentProof'),
  submitPayment
);
router.put('/:bookingId/payment/status', protect, authorize('owner'), updatePaymentStatus);

export default router;