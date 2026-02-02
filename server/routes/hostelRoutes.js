// server/routes/hostelRoutes.js
import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  createHostel,
  getHostels,
  getMyHostels,
  getHostel,
  updateHostel,
  deleteHostel,
  approveHostel,
} from '../controllers/hostelController.js';

const router = express.Router();

// � Owner-only routes (MUST come BEFORE generic :id routes)
router.get('/my', protect, authorize('owner'), getMyHostels);
router.put('/:id/approve', protect, authorize('admin'), approveHostel);

// 🔓 Public routes (no auth)
router.get('/', getHostels);
router.get('/:id', getHostel);

// 🔒 Owner-only routes (specific ID operations)
router.post('/', protect, authorize('owner'), createHostel);
router.put('/:id', protect, authorize('owner'), updateHostel);
router.delete('/:id', protect, authorize('owner'), deleteHostel);

export default router;