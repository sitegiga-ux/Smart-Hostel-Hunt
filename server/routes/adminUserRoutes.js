// server/routes/adminUserRoutes.js
import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  getAllUsers,
  getUserById,
  updateUserRole,
  verifyUser,
  deleteUser
} from '../controllers/adminUserController.js';

const router = express.Router();

// Admin-only routes
router.get('/', protect, authorize('admin'), getAllUsers);
router.get('/:id', protect, authorize('admin'), getUserById);
router.put('/:id/role', protect, authorize('admin'), updateUserRole);
router.put('/:id/verify', protect, authorize('admin'), verifyUser);
router.delete('/:id', protect, authorize('admin'), deleteUser);

export default router;