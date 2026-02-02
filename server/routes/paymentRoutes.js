// server/routes/paymentRoutes.js
import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  submitPayment,
  getPaymentByBooking,
  updatePaymentStatus,
  getOwnerPayments,
} from '../controllers/paymentController.js';

const router = express.Router();

// Owner special route (must come before /:bookingId)
router.get('/owner', protect, authorize('owner'), getOwnerPayments);

// Student routes
router.post('/', protect, authorize('student'), submitPayment);
router.get('/:bookingId', protect, getPaymentByBooking);

// Owner routes
router.put('/:paymentId/status', protect, authorize('owner'), updatePaymentStatus);

export default router;
