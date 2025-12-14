import { db } from '../../common/database';
import { User } from '../../common/types';
import { hashPassword } from '../../common/utils';
import { logger } from '../../common/logger';

export const userService = {
  async createUser(data: Partial<User> & { password: string }): Promise<User> {
    try {
      const { password, ...userData } = data;
      const password_hash = await hashPassword(password);

      const [user] = await db('users')
        .insert({
          ...userData,
          password_hash,
          created_at: new Date(),
          updated_at: new Date(),
        })
        .returning('*');
      
      // Remove password_hash from response
      delete user.password_hash;
      
      logger.info(`User created: ${user.id}`);
      return user;
    } catch (error: any) {
      logger.error('Error creating user:', error);
      if (error.code === '23505') {
        throw new Error('Email already exists');
      }
      throw new Error('Failed to create user');
    }
  },

  async getAllUsers(filters?: { role?: string; active?: boolean }): Promise<User[]> {
    try {
      let query = db('users').select(
        'id',
        'name',
        'email',
        'role',
        'dealer_id',
        'showroom_ids',
        'organization_id',
        'active',
        'last_login_at',
        'created_at',
        'updated_at'
      );

      if (filters?.role) {
        query = query.where('role', filters.role);
      }

      if (filters?.active !== undefined) {
        query = query.where('active', filters.active);
      }

      const users = await query.orderBy('created_at', 'desc');
      return users;
    } catch (error: any) {
      logger.error('Error fetching users:', error);
      throw new Error('Failed to fetch users');
    }
  },

  async getUserById(id: string): Promise<User | null> {
    try {
      const user = await db('users')
        .select(
          'id',
          'name',
          'email',
          'role',
          'dealer_id',
          'showroom_ids',
          'organization_id',
          'active',
          'last_login_at',
          'created_at',
          'updated_at'
        )
        .where('id', id)
        .first();

      return user || null;
    } catch (error: any) {
      logger.error('Error fetching user by ID:', error);
      throw new Error('Failed to fetch user');
    }
  },

  async updateUser(id: string, data: Partial<User>): Promise<User> {
    try {
      const [user] = await db('users')
        .where('id', id)
        .update({
          ...data,
          updated_at: new Date(),
        })
        .returning([
          'id',
          'name',
          'email',
          'role',
          'dealer_id',
          'showroom_ids',
          'organization_id',
          'active',
          'last_login_at',
          'created_at',
          'updated_at',
        ]);

      if (!user) {
        throw new Error('User not found');
      }

      logger.info(`User updated: ${id}`);
      return user;
    } catch (error: any) {
      logger.error('Error updating user:', error);
      throw new Error('Failed to update user');
    }
  },

  async deleteUser(id: string): Promise<void> {
    try {
      const deleted = await db('users').where('id', id).del();

      if (!deleted) {
        throw new Error('User not found');
      }

      logger.info(`User deleted: ${id}`);
    } catch (error: any) {
      logger.error('Error deleting user:', error);
      throw new Error('Failed to delete user');
    }
  },

  async updatePassword(id: string, newPassword: string): Promise<void> {
    try {
      const password_hash = await hashPassword(newPassword);

      await db('users')
        .where('id', id)
        .update({
          password_hash,
          updated_at: new Date(),
        });

      logger.info(`Password updated for user: ${id}`);
    } catch (error: any) {
      logger.error('Error updating password:', error);
      throw new Error('Failed to update password');
    }
  },

  async toggleUserStatus(id: string): Promise<User> {
    try {
      const user = await db('users').where('id', id).first();

      if (!user) {
        throw new Error('User not found');
      }

      const [updatedUser] = await db('users')
        .where('id', id)
        .update({
          active: !user.active,
          updated_at: new Date(),
        })
        .returning([
          'id',
          'name',
          'email',
          'role',
          'dealer_id',
          'showroom_ids',
          'organization_id',
          'active',
          'last_login_at',
          'created_at',
          'updated_at',
        ]);

      logger.info(`User status toggled: ${id}`);
      return updatedUser;
    } catch (error: any) {
      logger.error('Error toggling user status:', error);
      throw new Error('Failed to toggle user status');
    }
  },
};

