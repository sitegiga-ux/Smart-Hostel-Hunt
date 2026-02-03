// server/routes/verificationRoutes.js
import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  resendVerification,
  verifyOwnerDocuments,
  getPendingOwners,
  rejectOwner
} from '../controllers/verificationController.js';

const router = express.Router();

// Public route
router.post('/resend', protect, resendVerification);

// Admin-only routes
router.put('/owner/:id', protect, authorize('admin'), verifyOwnerDocuments);
router.get('/pending-owners', protect, authorize('admin'), getPendingOwners);
router.put('/reject-owner/:id', protect, authorize('admin'), rejectOwner);

export default router;