import { Request, Response } from 'express';
import { userService } from './user.service';
import { logger } from '../../common/logger';

export const userController = {
  async create(req: Request, res: Response) {
    try {
      const user = await userService.createUser(req.body);
      
      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: user,
      });
    } catch (error: any) {
      logger.error('Error in create user controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to create user',
      });
    }
  },

  async findAll(req: Request, res: Response) {
    try {
      const filters = {
        role: req.query.role as string,
        active: req.query.active === 'true' ? true : req.query.active === 'false' ? false : undefined,
      };

      const users = await userService.getAllUsers(filters);

      res.json({
        success: true,
        data: users,
      });
    } catch (error: any) {
      logger.error('Error in findAll users controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch users',
      });
    }
  },

  async findById(req: Request, res: Response) {
    try {
      const user = await userService.getUserById(req.params.id);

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
      logger.error('Error in findById user controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch user',
      });
    }
  },

  async update(req: Request, res: Response) {
    try {
      const user = await userService.updateUser(req.params.id, req.body);

      res.json({
        success: true,
        message: 'User updated successfully',
        data: user,
      });
    } catch (error: any) {
      logger.error('Error in update user controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to update user',
      });
    }
  },

  async remove(req: Request, res: Response) {
    try {
      await userService.deleteUser(req.params.id);

      res.json({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (error: any) {
      logger.error('Error in remove user controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to delete user',
      });
    }
  },

  async updatePassword(req: Request, res: Response) {
    try {
      const { password } = req.body;

      if (!password) {
        return res.status(400).json({
          success: false,
          message: 'Password is required',
        });
      }

      await userService.updatePassword(req.params.id, password);

      res.json({
        success: true,
        message: 'Password updated successfully',
      });
    } catch (error: any) {
      logger.error('Error in updatePassword controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to update password',
      });
    }
  },

  async toggleStatus(req: Request, res: Response) {
    try {
      const user = await userService.toggleUserStatus(req.params.id);

      res.json({
        success: true,
        message: 'User status updated successfully',
        data: user,
      });
    } catch (error: any) {
      logger.error('Error in toggleStatus controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to toggle user status',
      });
    }
  },
};

