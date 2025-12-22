import bcrypt from 'bcryptjs';
import { db } from '../../common/database';
import { logger } from '../../common/logger';

export interface AdminUser {
  id: string;
  email: string;
  password_hash?: string; // Never return this in responses
  name: string;
  phone: string;
  role: 'ADMIN' | 'USER';
  active: boolean;
  last_login_at?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface CreateAdminUserDto {
  email: string;
  password: string;
  name: string;
  phone: string;
  role: 'ADMIN' | 'USER';
}

export interface UpdateAdminUserDto {
  name?: string;
  phone?: string;
  role?: 'ADMIN' | 'USER';
  active?: boolean;
}

const SALT_ROUNDS = 10;

export const adminUserService = {
  /**
   * Hash password using bcrypt
   */
  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS);
  },

  /**
   * Verify password against hash
   */
  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  },

  /**
   * Sanitize user object (remove password_hash)
   */
  sanitizeUser(user: any): AdminUser {
    const { password_hash, ...sanitized } = user;
    return sanitized;
  },

  /**
   * Get all admin users
   */
  async getAllUsers(): Promise<AdminUser[]> {
    try {
      const users = await db('admin_users')
        .select('*')
        .orderBy('created_at', 'desc');
      
      return users.map(user => this.sanitizeUser(user));
    } catch (error: any) {
      logger.error('Error fetching admin users:', error);
      throw new Error('Failed to fetch users');
    }
  },

  /**
   * Get user by ID
   */
  async getUserById(id: string): Promise<AdminUser | null> {
    try {
      const user = await db('admin_users')
        .where('id', id)
        .first();
      
      return user ? this.sanitizeUser(user) : null;
    } catch (error: any) {
      logger.error('Error fetching user by ID:', error);
      throw new Error('Failed to fetch user');
    }
  },

  /**
   * Get user by email (for login)
   */
  async getUserByEmail(email: string): Promise<AdminUser | null> {
    try {
      const user = await db('admin_users')
        .where('email', email.toLowerCase())
        .first();
      
      return user || null;
    } catch (error: any) {
      logger.error('Error fetching user by email:', error);
      throw new Error('Failed to fetch user');
    }
  },

  /**
   * Create a new admin user
   */
  async createUser(data: CreateAdminUserDto): Promise<AdminUser> {
    try {
      // Check if email already exists
      const existing = await this.getUserByEmail(data.email);
      if (existing) {
        throw new Error('Email already exists');
      }

      // Hash password
      const password_hash = await this.hashPassword(data.password);

      // Create user
      const [user] = await db('admin_users')
        .insert({
          email: data.email.toLowerCase(),
          password_hash,
          name: data.name,
          phone: data.phone,
          role: data.role,
          active: true,
          created_at: new Date(),
          updated_at: new Date(),
        })
        .returning('*');

      logger.info(`Admin user created: ${user.id} (${user.email})`);
      return this.sanitizeUser(user);
    } catch (error: any) {
      logger.error('Error creating admin user:', error);
      throw error;
    }
  },

  /**
   * Update user details (not password)
   */
  async updateUser(id: string, data: UpdateAdminUserDto): Promise<AdminUser> {
    try {
      const [user] = await db('admin_users')
        .where('id', id)
        .update({
          ...data,
          updated_at: new Date(),
        })
        .returning('*');

      if (!user) {
        throw new Error('User not found');
      }

      logger.info(`Admin user updated: ${id}`);
      return this.sanitizeUser(user);
    } catch (error: any) {
      logger.error('Error updating admin user:', error);
      throw error;
    }
  },

  /**
   * Reset user password (admin only)
   */
  async resetPassword(id: string, newPassword: string): Promise<void> {
    try {
      const password_hash = await this.hashPassword(newPassword);

      await db('admin_users')
        .where('id', id)
        .update({
          password_hash,
          updated_at: new Date(),
        });

      logger.info(`Password reset for user: ${id}`);
    } catch (error: any) {
      logger.error('Error resetting password:', error);
      throw new Error('Failed to reset password');
    }
  },

  /**
   * Update last login timestamp
   */
  async updateLastLogin(id: string): Promise<void> {
    try {
      await db('admin_users')
        .where('id', id)
        .update({
          last_login_at: new Date(),
        });
    } catch (error: any) {
      logger.error('Error updating last login:', error);
      // Don't throw, this is not critical
    }
  },

  /**
   * Authenticate user (for login)
   */
  async authenticate(email: string, password: string): Promise<AdminUser | null> {
    try {
      const user = await db('admin_users')
        .where('email', email.toLowerCase())
        .first();

      if (!user) {
        return null;
      }

      // Check if user is active
      if (!user.active) {
        throw new Error('User account is inactive');
      }

      // Verify password
      const isValid = await this.verifyPassword(password, user.password_hash);
      if (!isValid) {
        return null;
      }

      // Update last login
      await this.updateLastLogin(user.id);

      return this.sanitizeUser(user);
    } catch (error: any) {
      logger.error('Error authenticating user:', error);
      throw error;
    }
  },

  /**
   * Delete user (soft delete by setting active = false)
   */
  async deleteUser(id: string): Promise<void> {
    try {
      await db('admin_users')
        .where('id', id)
        .update({
          active: false,
          updated_at: new Date(),
        });

      logger.info(`Admin user deactivated: ${id}`);
    } catch (error: any) {
      logger.error('Error deleting admin user:', error);
      throw new Error('Failed to delete user');
    }
  },
};

