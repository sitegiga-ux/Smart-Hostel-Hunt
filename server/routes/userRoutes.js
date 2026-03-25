// server/routes/userRoutes.js
import express from 'express';
import { protect } from '../middleware/auth.js';
import {
  getProfile,
  updateProfile,
  changePassword,
  getPaymentDetails,
  updatePaymentDetails,
  getOwnerPaymentDetailsPublic,
} from '../controllers/userController.js';

const router = express.Router();

// Protected routes (require authentication)
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/password', protect, changePassword);
router.get('/payment-details', protect, getPaymentDetails);
router.put('/payment-details', protect, updatePaymentDetails);

// Public route (no authentication needed - for payment page)
router.get('/:userId/payment-details-public', getOwnerPaymentDetailsPublic);

export default router;
