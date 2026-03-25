// server/routes/hostelRoutes.js
import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { uploadMultiple } from '../middleware/upload.js'; // 👈 Added upload middleware
import {
  createHostel,
  getHostels,
  getMyHostels,
  getHostel,
  debugGetHostel,
  updateHostel,
  deleteHostel,
  approveHostel,
  getPendingHostels,
  repairMissingStatus,
} from '../controllers/hostelController.js';

const router = express.Router();

// 🛡️ Owner-only routes (MUST come BEFORE generic :id routes)
router.get('/my', protect, authorize('owner'), getMyHostels);
router.put('/:id/approve', protect, authorize('admin'), approveHostel);
router.get('/pending', protect, authorize('admin'), getPendingHostels);

//  Admin repair route
router.get('/repair/missing-status', protect, authorize('admin'), repairMissingStatus);

// 🔓 Public routes (no auth)
router.get('/', getHostels);
router.get('/:id/debug', debugGetHostel); // Debug endpoint
router.get('/:id', getHostel);

// 🔒 Owner-only routes with image upload (specific ID operations)
router.post('/', protect, authorize('owner'), uploadMultiple('images'), createHostel); // 👈 Added middleware
router.put('/:id', protect, authorize('owner'), uploadMultiple('images'), updateHostel); // 👈 Added middleware
router.delete('/:id', protect, authorize('owner'), deleteHostel);

export default router;
