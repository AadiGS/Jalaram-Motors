import { Request, Response } from 'express';
import { adminUserService } from './admin-user.service';
import { logger } from '../../common/logger';
import { AuthRequest } from '../../common/types';

export const adminUserController = {
  /**
   * Get all admin users
   * GET /api/admin-users
   */
  async getAll(req: AuthRequest, res: Response) {
    try {
      // Authorization already handled by middleware
      const users = await adminUserService.getAllUsers();
      
      res.json({
        success: true,
        data: users,
      });
    } catch (error: any) {
      logger.error('Error in getAll admin users controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch users',
      });
    }
  },

  /**
   * Get user by ID
   * GET /api/admin-users/:id
   */
  async getById(req: AuthRequest, res: Response) {
    try {
      // Authorization already handled by middleware
      const user = await adminUserService.getUserById(req.params.id);
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      res.json({
        success: true,
        data: user,
      });
    } catch (error: any) {
      logger.error('Error in getById admin users controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch user',
      });
    }
  },

  /**
   * Create a new admin user
   * POST /api/admin-users
   */
  async create(req: AuthRequest, res: Response) {
    try {
      // Authorization already handled by middleware
      const { email, password, name, phone, role } = req.body;

      // Validate required fields
      if (!email || !password || !name || !phone || !role) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields: email, password, name, phone, role',
        });
      }

      // Validate role
      if (!['ADMIN', 'USER'].includes(role)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid role. Must be ADMIN or USER',
        });
      }

      const user = await adminUserService.createUser({
        email,
        password,
        name,
        phone,
        role,
      });

      res.status(201).json({
        success: true,
        data: user,
        message: 'User created successfully',
      });
    } catch (error: any) {
      logger.error('Error in create admin users controller:', error);
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create user',
      });
    }
  },

  /**
   * Update user details
   * PUT /api/admin-users/:id
   */
  async update(req: AuthRequest, res: Response) {
    try {
      // Authorization already handled by middleware
      const { name, phone, role, active } = req.body;

      const user = await adminUserService.updateUser(req.params.id, {
        name,
        phone,
        role,
        active,
      });

      res.json({
        success: true,
        data: user,
        message: 'User updated successfully',
      });
    } catch (error: any) {
      logger.error('Error in update admin users controller:', error);
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to update user',
      });
    }
  },

  /**
   * Reset user password
   * POST /api/admin-users/:id/reset-password
   */
  async resetPassword(req: AuthRequest, res: Response) {
    try {
      // Authorization already handled by middleware
      const { newPassword } = req.body;

      if (!newPassword) {
        return res.status(400).json({
          success: false,
          message: 'New password is required',
        });
      }

      await adminUserService.resetPassword(req.params.id, newPassword);

      res.json({
        success: true,
        message: 'Password reset successfully',
      });
    } catch (error: any) {
      logger.error('Error in resetPassword admin users controller:', error);
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to reset password',
      });
    }
  },

  /**
   * Delete/deactivate user
   * DELETE /api/admin-users/:id
   */
  async delete(req: AuthRequest, res: Response) {
    try {
      // Authorization already handled by middleware
      // Prevent deleting self
      if (req.user?.userId === req.params.id) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete your own account',
        });
      }

      await adminUserService.deleteUser(req.params.id);

      res.json({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (error: any) {
      logger.error('Error in delete admin users controller:', error);
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to delete user',
      });
    }
  },
};

