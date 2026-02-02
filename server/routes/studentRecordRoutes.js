// server/routes/studentRecordRoutes.js
import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  createStudentRecord,
  getMyRecords,
  getRecord,
  checkOut,
  updateRentStatus,
  getRecordsByOwner,
} from '../controllers/studentRecordController.js';

const router = express.Router();

// Special routes (must come before /:recordId)
router.get('/my', protect, authorize('student'), getMyRecords);
router.get('/owner', protect, authorize('owner'), getRecordsByOwner);

// Student routes
router.post('/', protect, authorize('student'), createStudentRecord);
router.get('/:recordId', protect, authorize('student'), getRecord);
router.put('/:recordId/checkout', protect, authorize('student'), checkOut);
router.put('/:recordId/rent-status', protect, authorize('student'), updateRentStatus);

export default router;
