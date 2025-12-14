import { Router } from 'express';
import { userController } from './user.controller';
import { authenticate, authorize } from '../../common/middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all users
router.get('/', authorize('SUPER_ADMIN'), userController.findAll);

// Get user by ID
router.get('/:id', authorize('SUPER_ADMIN'), userController.findById);

// Create user (super admin only)
router.post('/', authorize('SUPER_ADMIN'), userController.create);

// Update user (super admin only)
router.put('/:id', authorize('SUPER_ADMIN'), userController.update);

// Delete user (super admin only)
router.delete('/:id', authorize('SUPER_ADMIN'), userController.remove);

// Update user password (super admin only)
router.post(
  '/:id/password',
  authorize('SUPER_ADMIN'),
  userController.updatePassword
);

// Toggle user active status (super admin only)
router.post(
  '/:id/toggle-status',
  authorize('SUPER_ADMIN'),
  userController.toggleStatus
);

export default router;

