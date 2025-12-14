import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import { AuthRequest } from '../../common/types';
import { successResponse, errorResponse } from '../../common/utils';
import { AppError } from '../../common/middleware/error-handler';

const authService = new AuthService();

export class AuthController {
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        throw new AppError(400, 'Email and password are required');
      }

      const result = await authService.login(email, password);

      res.json(successResponse(result, 'Login successful'));
    } catch (error) {
      next(error);
    }
  }

  async refreshToken(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        throw new AppError(400, 'Refresh token is required');
      }

      const newAccessToken = await authService.refreshAccessToken(refreshToken);

      res.json(successResponse({ token: newAccessToken }, 'Token refreshed'));
    } catch (error) {
      next(error);
    }
  }

  async changePassword(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new AppError(401, 'Not authenticated');
      }

      const { oldPassword, newPassword } = req.body;

      if (!oldPassword || !newPassword) {
        throw new AppError(400, 'Old password and new password are required');
      }

      if (newPassword.length < 8) {
        throw new AppError(400, 'New password must be at least 8 characters');
      }

      await authService.changePassword(req.user.userId, oldPassword, newPassword);

      res.json(successResponse(null, 'Password changed successfully'));
    } catch (error) {
      next(error);
    }
  }

  async getProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new AppError(401, 'Not authenticated');
      }

      res.json(successResponse(req.user, 'Profile retrieved'));
    } catch (error) {
      next(error);
    }
  }
}

