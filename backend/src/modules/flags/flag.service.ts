import { db } from '../../common/database';
import { logger } from '../../common/logger';

export interface Flag {
  id: string;
  name: string;
  slug: string;
  color: string;
  icon?: string;
  display_order: number;
  active: boolean;
  created_at: Date;
  updated_at: Date;
}

export const flagService = {
  async getAllFlags(activeOnly: boolean = false): Promise<Flag[]> {
    try {
      let query = db<Flag>('flags').select('*').orderBy('display_order', 'asc');
      
      if (activeOnly) {
        query = query.where('active', true);
      }
      
      const flags = await query;
      return flags;
    } catch (error: any) {
      logger.error('Error fetching flags:', error);
      throw new Error('Failed to fetch flags');
    }
  },

  async getFlagById(id: string): Promise<Flag | null> {
    try {
      const flag = await db<Flag>('flags').where('id', id).first();
      return flag || null;
    } catch (error: any) {
      logger.error('Error fetching flag by ID:', error);
      throw new Error('Failed to fetch flag');
    }
  },

  async createFlag(data: Partial<Flag>): Promise<Flag> {
    try {
      const [flag] = await db('flags')
        .insert({
          ...data,
          created_at: new Date(),
          updated_at: new Date(),
        })
        .returning('*');
      
      logger.info(`Flag created: ${flag.id}`);
      return flag;
    } catch (error: any) {
      logger.error('Error creating flag:', error);
      throw new Error('Failed to create flag');
    }
  },

  async updateFlag(id: string, data: Partial<Flag>): Promise<Flag> {
    try {
      const [flag] = await db('flags')
        .where('id', id)
        .update({
          ...data,
          updated_at: new Date(),
        })
        .returning('*');

      if (!flag) {
        throw new Error('Flag not found');
      }

      logger.info(`Flag updated: ${id}`);
      return flag;
    } catch (error: any) {
      logger.error('Error updating flag:', error);
      throw new Error('Failed to update flag');
    }
  },

  async deleteFlag(id: string): Promise<void> {
    try {
      await db('flags').where('id', id).delete();
      logger.info(`Flag deleted: ${id}`);
    } catch (error: any) {
      logger.error('Error deleting flag:', error);
      throw new Error('Failed to delete flag');
    }
  },
};
