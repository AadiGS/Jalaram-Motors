import { db } from '../../common/database';
import { Dealer, Showroom } from '../../common/types';
import { logger } from '../../common/logger';

export const dealerService = {
  // Dealer methods
  async createDealer(data: Partial<Dealer>): Promise<Dealer> {
    try {
      const [dealer] = await db('dealers')
        .insert({
          ...data,
          created_at: new Date(),
          updated_at: new Date(),
        })
        .returning('*');
      
      logger.info(`Dealer created: ${dealer.id}`);
      return dealer;
    } catch (error: any) {
      logger.error('Error creating dealer:', error);
      throw new Error('Failed to create dealer');
    }
  },

  async getAllDealers(filters?: { active?: boolean }): Promise<Dealer[]> {
    try {
      // Get dealers with showroom count
      let query = db('dealers')
        .select(
          'dealers.*',
          db.raw('COUNT(DISTINCT showrooms.id)::int as showroom_count')
        )
        .leftJoin('showrooms', 'showrooms.dealer_id', 'dealers.id')
        .groupBy('dealers.id')
        .orderBy('dealers.name', 'asc');

      if (filters?.active !== undefined) {
        query = query.where('dealers.active', filters.active);
      }

      const dealers = await query;
      return dealers;
    } catch (error: any) {
      logger.error('Error fetching dealers:', error);
      throw new Error('Failed to fetch dealers');
    }
  },

  async getDealerById(id: string): Promise<Dealer | null> {
    try {
      const dealer = await db('dealers').where('id', id).first();

      if (dealer) {
        // Get associated showrooms
        const showrooms = await db('showrooms')
          .where('dealer_id', id)
          .orderBy('name', 'asc');
        dealer.showrooms = showrooms;
      }

      return dealer || null;
    } catch (error: any) {
      logger.error('Error fetching dealer by ID:', error);
      throw new Error('Failed to fetch dealer');
    }
  },

  async updateDealer(id: string, data: Partial<Dealer>): Promise<Dealer> {
    try {
      const [dealer] = await db('dealers')
        .where('id', id)
        .update({
          ...data,
          updated_at: new Date(),
        })
        .returning('*');

      if (!dealer) {
        throw new Error('Dealer not found');
      }

      logger.info(`Dealer updated: ${id}`);
      return dealer;
    } catch (error: any) {
      logger.error('Error updating dealer:', error);
      throw new Error('Failed to update dealer');
    }
  },

  async deleteDealer(id: string): Promise<void> {
    try {
      const deleted = await db('dealers').where('id', id).del();

      if (!deleted) {
        throw new Error('Dealer not found');
      }

      logger.info(`Dealer deleted: ${id}`);
    } catch (error: any) {
      logger.error('Error deleting dealer:', error);
      throw new Error('Failed to delete dealer');
    }
  },

  // Showroom methods
  async createShowroom(data: Partial<Showroom>): Promise<Showroom> {
    try {
      const [showroom] = await db('showrooms')
        .insert({
          ...data,
          created_at: new Date(),
          updated_at: new Date(),
        })
        .returning('*');
      
      logger.info(`Showroom created: ${showroom.id}`);
      return showroom;
    } catch (error: any) {
      logger.error('Error creating showroom:', error);
      throw new Error('Failed to create showroom');
    }
  },

  async getAllShowrooms(filters?: { dealer_id?: string; active?: boolean }): Promise<Showroom[]> {
    try {
      // Get showrooms with product count
      let query = db('showrooms')
        .select(
          'showrooms.*',
          'dealers.name as dealer_name',
          db.raw('COUNT(DISTINCT product_showrooms.product_id)::int as product_count')
        )
        .leftJoin('dealers', 'showrooms.dealer_id', 'dealers.id')
        .leftJoin('product_showrooms', function() {
          this.on('product_showrooms.showroom_id', '=', 'showrooms.id');
        })
        .leftJoin('products', function() {
          this.on('products.id', '=', 'product_showrooms.product_id')
              .andOn('products.active', '=', db.raw('true'));
        })
        .groupBy('showrooms.id', 'dealers.name')
        .orderBy('showrooms.name', 'asc');

      if (filters?.dealer_id) {
        query = query.where('showrooms.dealer_id', filters.dealer_id);
      }

      if (filters?.active !== undefined) {
        query = query.where('showrooms.active', filters.active);
      }

      const showrooms = await query;
      return showrooms;
    } catch (error: any) {
      logger.error('Error fetching showrooms:', error);
      throw new Error('Failed to fetch showrooms');
    }
  },

  async getShowroomById(id: string): Promise<Showroom | null> {
    try {
      const showroom = await db('showrooms')
        .select('showrooms.*', 'dealers.name as dealer_name')
        .leftJoin('dealers', 'showrooms.dealer_id', 'dealers.id')
        .where('showrooms.id', id)
        .first();

      return showroom || null;
    } catch (error: any) {
      logger.error('Error fetching showroom by ID:', error);
      throw new Error('Failed to fetch showroom');
    }
  },

  async updateShowroom(id: string, data: Partial<Showroom>): Promise<Showroom> {
    try {
      const [showroom] = await db('showrooms')
        .where('id', id)
        .update({
          ...data,
          updated_at: new Date(),
        })
        .returning('*');

      if (!showroom) {
        throw new Error('Showroom not found');
      }

      logger.info(`Showroom updated: ${id}`);
      return showroom;
    } catch (error: any) {
      logger.error('Error updating showroom:', error);
      throw new Error('Failed to update showroom');
    }
  },

  async deleteShowroom(id: string): Promise<void> {
    try {
      const deleted = await db('showrooms').where('id', id).del();

      if (!deleted) {
        throw new Error('Showroom not found');
      }

      logger.info(`Showroom deleted: ${id}`);
    } catch (error: any) {
      logger.error('Error deleting showroom:', error);
      throw new Error('Failed to delete showroom');
    }
  },
};

