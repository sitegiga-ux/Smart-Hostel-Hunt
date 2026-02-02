// server/routes/roomRoutes.js
import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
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

// 🔒 Owner-only routes (authentication + authorization required)
router.post('/', protect, authorize('owner'), createRoom);
router.put('/:roomId', protect, authorize('owner'), updateRoom);
router.delete('/:roomId', protect, authorize('owner'), deleteRoom);

export default router;