import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { db } from '../../common/database';
import { appConfig } from '../../config/app.config';
import { User, JWTPayload } from '../../common/types';
import { AppError } from '../../common/middleware/error-handler';
import { adminUserService, AdminUser } from './admin-user.service';

export class AuthService {
  async login(email: string, password: string): Promise<{ user: Partial<User | AdminUser>; token: string; refreshToken: string }> {
    // First, try to find in admin_users table
    const adminUser = await db('admin_users')
      .where({ email: email.toLowerCase(), active: true })
      .first();

    if (adminUser) {
      // Verify password
      const isPasswordValid = await bcrypt.compare(password, adminUser.password_hash);
      if (!isPasswordValid) {
        throw new AppError(401, 'Invalid credentials');
      }

      // Update last login
      await db('admin_users')
        .where({ id: adminUser.id })
        .update({ last_login_at: db.fn.now() });

      // Generate tokens for admin user
      const token = this.generateAdminAccessToken(adminUser);
      const refreshToken = this.generateAdminRefreshToken(adminUser);

      // Remove sensitive data
      const { password_hash, ...userWithoutPassword } = adminUser;

      return {
        user: { ...userWithoutPassword, isAdmin: true },
        token,
        refreshToken,
      };
    }

    // Fall back to regular users table (for customer users)
    const user = await db<User>('users')
      .where({ email, active: true })
      .first();

    if (!user) {
      throw new AppError(401, 'Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new AppError(401, 'Invalid credentials');
    }

    // Update last login
    await db('users')
      .where({ id: user.id })
      .update({ last_login_at: db.fn.now() });

    // Generate tokens
    const token = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    // Remove sensitive data
    const { password_hash, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      token,
      refreshToken,
    };
  }

  async changePassword(userId: string, oldPassword: string, newPassword: string): Promise<void> {
    const user = await db<User>('users').where({ id: userId }).first();

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    // Verify old password
    const isPasswordValid = await bcrypt.compare(oldPassword, user.password_hash);
    if (!isPasswordValid) {
      throw new AppError(401, 'Invalid current password');
    }

    // Hash new password
    const newPasswordHash = await bcrypt.hash(newPassword, appConfig.security.bcryptRounds);

    // Update password
    await db('users')
      .where({ id: userId })
      .update({ password_hash: newPasswordHash, updated_at: db.fn.now() });
  }

  async createUser(userData: {
    name: string;
    email: string;
    password: string;
    role: string;
    assigned_branch_ids?: string[];
  }): Promise<Partial<User>> {
    // Check if user exists
    const existingUser = await db<User>('users').where({ email: userData.email }).first();
    if (existingUser) {
      throw new AppError(409, 'User with this email already exists');
    }

    // Hash password
    const password_hash = await bcrypt.hash(userData.password, appConfig.security.bcryptRounds);

    // Insert user
    const [user] = await db<User>('users')
      .insert({
        name: userData.name,
        email: userData.email,
        password_hash,
        role: userData.role as any,
        assigned_branch_ids: userData.assigned_branch_ids || [],
        active: true,
      })
      .returning('*');

    const { password_hash: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  generateAccessToken(user: User): string {
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      branchIds: user.assigned_branch_ids || [],
    };

    const options: SignOptions = {
      expiresIn: appConfig.jwt.expiresIn as any,
    };

    return jwt.sign(payload, appConfig.jwt.secret, options);
  }

  generateAdminAccessToken(user: AdminUser): string {
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      role: user.role as any,
      isAdmin: true,
    };

    const options: SignOptions = {
      expiresIn: appConfig.jwt.expiresIn as any,
    };

    return jwt.sign(payload, appConfig.jwt.secret, options);
  }

  generateRefreshToken(user: User): string {
    const options: SignOptions = {
      expiresIn: appConfig.jwt.refreshExpiresIn as any,
    };

    return jwt.sign({ userId: user.id }, appConfig.jwt.secret, options);
  }

  generateAdminRefreshToken(user: AdminUser): string {
    const options: SignOptions = {
      expiresIn: appConfig.jwt.refreshExpiresIn as any,
    };

    return jwt.sign({ userId: user.id, isAdmin: true }, appConfig.jwt.secret, options);
  }

  verifyToken(token: string): JWTPayload {
    try {
      return jwt.verify(token, appConfig.jwt.secret) as JWTPayload;
    } catch (error) {
      throw new AppError(401, 'Invalid or expired token');
    }
  }

  async refreshAccessToken(refreshToken: string): Promise<string> {
    try {
      const decoded = jwt.verify(refreshToken, appConfig.jwt.secret) as { userId: string };
      
      const user = await db<User>('users')
        .where({ id: decoded.userId, active: true })
        .first();

      if (!user) {
        throw new AppError(401, 'User not found or inactive');
      }

      return this.generateAccessToken(user);
    } catch (error) {
      throw new AppError(401, 'Invalid refresh token');
    }
  }
}

