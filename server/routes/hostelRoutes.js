import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  createHostel,
  getHostels,
  approveHostel,
} from '../controllers/hostelController.js';

const router = express.Router();

// Owner: create hostel
router.post('/', protect, authorize('owner'), createHostel);

// Public: list hostels (students/anyone)
router.get('/', getHostels);

// Admin: approve / reject hostel
router.put('/:id/approve', protect, authorize('admin'), approveHostel);

export default router;
