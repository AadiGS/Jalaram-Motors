import { Response, NextFunction } from 'express';
import { AuthRequest, UserRole } from '../types';
import { AuthService } from '../../modules/auth/auth.service';
import { AppError } from './error-handler';
import { logger } from '../logger';

const authService = new AuthService();

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      logger.debug('[Auth] No auth header or invalid format');
      throw new AppError(401, 'No token provided');
    }

    const token = authHeader.substring(7);
    const decoded = authService.verifyToken(token);
    
    logger.debug('[Auth] Token verified', { userId: decoded.userId, role: decoded.role });

    req.user = decoded;
    next();
  } catch (error) {
    logger.error('[Auth] Authentication error', { error: error instanceof AppError ? error.message : error });
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        error: error.message,
      });
    }
    return res.status(401).json({
      success: false,
      error: 'Authentication failed',
    });
  }
}

// Optional authentication - sets req.user if token is present, but doesn't fail if not
export function optionalAuthenticate(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    logger.debug('[optionalAuthenticate] Auth header', { present: !!authHeader });

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = authService.verifyToken(token);
      req.user = decoded;
      logger.debug('[optionalAuthenticate] User authenticated', { userId: decoded.userId });
    } else {
      logger.debug('[optionalAuthenticate] No valid auth header, continuing as public');
    }
    
    // Continue regardless of whether authentication succeeded
    next();
  } catch (error) {
    // If token verification fails, just continue without setting req.user
    logger.debug('[optionalAuthenticate] Token verification failed', { error });
    next();
  }
}

export function authorize(...allowedRoles: (UserRole | string)[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      logger.debug('[Authorize] No user in request');
      return res.status(401).json({
        success: false,
        error: 'Not authenticated',
      });
    }

    logger.debug('[Authorize] Checking role', { userRole: req.user.role, allowedRoles });
    
    if (!allowedRoles.includes(req.user.role as any)) {
      logger.warn('[Authorize] Role mismatch', { userRole: req.user.role, allowedRoles });
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions',
      });
    }

    next();
  };
}

export function authorizeBranch(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Not authenticated',
    });
  }

  // Super admin can access all branches
  if (req.user.role === UserRole.SUPER_ADMIN) {
    return next();
  }

  // Check if user has access to the requested branch
  const branchId = req.params.branchId || req.body.branch_id;
  
  if (branchId && req.user.branchIds && !req.user.branchIds.includes(branchId)) {
    return res.status(403).json({
      success: false,
      error: 'No access to this branch',
    });
  }

  next();
}

