// server/routes/roomRoutes.js
import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { uploadMultiple } from '../middleware/upload.js'; // 👈 Added upload middleware
import {
  createRoom,
  getRoomsByHostel,
  getRoom,
  updateRoom,
  deleteRoom,
} from '../controllers/roomController.js';

const router = express.Router();

// 🔓 Public routes (no authentication required)
router.get('/hostel/:hostelId', getRoomsByHostel);
router.get('/:roomId', getRoom);

// 🔒 Owner-only routes with image upload (authentication + authorization required)
router.post('/', protect, authorize('owner'), uploadMultiple('images'), createRoom); // 👈 Added middleware
router.put('/:roomId', protect, authorize('owner'), uploadMultiple('images'), updateRoom); // 👈 Added middleware
router.delete('/:roomId', protect, authorize('owner'), deleteRoom);

export default router;