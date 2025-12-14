import { Response, NextFunction } from 'express';
import { AuthRequest, UserRole } from '../types';
import { AuthService } from '../../modules/auth/auth.service';
import { AppError } from './error-handler';

const authService = new AuthService();

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(401, 'No token provided');
    }

    const token = authHeader.substring(7);
    const decoded = authService.verifyToken(token);

    req.user = decoded;
    next();
  } catch (error) {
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
    console.log('[optionalAuthenticate] Auth header:', authHeader ? 'present' : 'missing');

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = authService.verifyToken(token);
      req.user = decoded;
      console.log('[optionalAuthenticate] User authenticated:', decoded.id);
    } else {
      console.log('[optionalAuthenticate] No valid auth header, continuing as public');
    }
    
    // Continue regardless of whether authentication succeeded
    next();
  } catch (error) {
    // If token verification fails, just continue without setting req.user
    console.log('[optionalAuthenticate] Token verification failed:', error);
    next();
  }
}

export function authorize(...allowedRoles: (UserRole | string)[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Not authenticated',
      });
    }

    if (!allowedRoles.includes(req.user.role as any)) {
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
  
  if (branchId && !req.user.branchIds.includes(branchId)) {
    return res.status(403).json({
      success: false,
      error: 'No access to this branch',
    });
  }

  next();
}

