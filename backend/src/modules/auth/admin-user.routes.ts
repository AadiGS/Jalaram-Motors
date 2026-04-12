import { Router } from 'express';
import { authenticate, authorize } from '../../common/middleware/auth';
import { adminUserController } from './admin-user.controller';
import { UserRole } from '../../common/types';

const router = Router();

// All routes require authentication and admin role
router.use(authenticate, authorize(UserRole.ADMIN, UserRole.SUPER_ADMIN));

/**
 * @route   GET /api/admin-users
 * @desc    Get all admin users
 * @access  Admin only
 */
router.get('/', adminUserController.getAll);

/**
 * @route   GET /api/admin-users/:id
 * @desc    Get user by ID
 * @access  Admin only
 */
router.get('/:id', adminUserController.getById);

/**
 * @route   POST /api/admin-users
 * @desc    Create a new admin user
 * @access  Admin only
 */
router.post('/', adminUserController.create);

/**
 * @route   PUT /api/admin-users/:id
 * @desc    Update user details
 * @access  Admin only
 */
router.put('/:id', adminUserController.update);

/**
 * @route   POST /api/admin-users/:id/reset-password
 * @desc    Reset user password
 * @access  Admin only
 */
router.post('/:id/reset-password', adminUserController.resetPassword);

/**
 * @route   DELETE /api/admin-users/:id
 * @desc    Delete/deactivate user
 * @access  Admin only
 */
router.delete('/:id', adminUserController.delete);

export default router;

