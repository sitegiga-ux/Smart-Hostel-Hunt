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

// 🔓 Public routes (no auth)
router.get('/', getHostels);
router.get('/:id', getHostel);

// 🔒 Owner-only routes
router.post('/', protect, authorize('owner'), createHostel);
router.get('/my', protect, authorize('owner'), getMyHostels);
router.put('/:id', protect, authorize('owner'), updateHostel);
router.delete('/:id', protect, authorize('owner'), deleteHostel);

// 👮 Admin-only route (MUST come AFTER general :id routes to avoid conflict)
router.put('/:id/approve', protect, authorize('admin'), approveHostel);

export default router;