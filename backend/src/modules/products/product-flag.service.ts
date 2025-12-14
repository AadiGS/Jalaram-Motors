import { db } from '../../common/database';
import { logger } from '../../common/logger';

interface ProductFlag {
  id: string;
  product_id: string;
  flag_id: string;
  start_date: Date;
  end_date: Date;
  active: boolean;
  created_at: Date;
  updated_at: Date;
}

interface ProductFlagWithDetails extends ProductFlag {
  flag_name?: string;
  flag_color?: string;
  flag_icon?: string;
}

interface CreateProductFlagDto {
  product_id: string;
  flag_id: string;
  start_date: string; // YYYY-MM-DD format
  end_date: string;   // YYYY-MM-DD format
  active?: boolean;
}

export const productFlagService = {
  /**
   * Assign a flag to a product with date range
   */
  async assignFlag(data: CreateProductFlagDto): Promise<ProductFlag> {
    try {
      // Validate dates
      const startDate = new Date(data.start_date);
      const endDate = new Date(data.end_date);

      if (endDate < startDate) {
        throw new Error('End date must be on or after start date');
      }

      const [productFlag] = await db('product_flags')
        .insert({
          product_id: data.product_id,
          flag_id: data.flag_id,
          start_date: data.start_date,
          end_date: data.end_date,
          active: data.active !== undefined ? data.active : true,
          created_at: new Date(),
          updated_at: new Date(),
        })
        .returning('*');

      logger.info(`Flag assigned to product: ${data.product_id}`);
      return productFlag;
    } catch (error: any) {
      logger.error('Error assigning flag to product:', error);
      throw new Error(error.message || 'Failed to assign flag');
    }
  },

  /**
   * Get all flags for a product (including inactive and past/future)
   */
  async getProductFlags(productId: string): Promise<ProductFlagWithDetails[]> {
    try {
      const flags = await db('product_flags')
        .select(
          'product_flags.*',
          'flags.name as flag_name',
          'flags.color as flag_color',
          'flags.icon as flag_icon'
        )
        .leftJoin('flags', 'product_flags.flag_id', 'flags.id')
        .where('product_flags.product_id', productId)
        .orderBy('product_flags.start_date', 'asc');

      return flags;
    } catch (error: any) {
      logger.error('Error fetching product flags:', error);
      throw new Error('Failed to fetch product flags');
    }
  },

  /**
   * Get active flags for a product on a specific date (defaults to today)
   */
  async getActiveFlags(productId: string, date?: Date): Promise<ProductFlagWithDetails[]> {
    try {
      const checkDate = date || new Date();
      const dateString = checkDate.toISOString().split('T')[0]; // YYYY-MM-DD

      const flags = await db('product_flags')
        .select(
          'product_flags.*',
          'flags.name as flag_name',
          'flags.color as flag_color',
          'flags.icon as flag_icon'
        )
        .leftJoin('flags', 'product_flags.flag_id', 'flags.id')
        .where('product_flags.product_id', productId)
        .where('product_flags.active', true)
        .whereRaw('product_flags.start_date <= ?', [dateString])
        .whereRaw('product_flags.end_date >= ?', [dateString])
        .orderBy('product_flags.start_date', 'asc');

      return flags;
    } catch (error: any) {
      logger.error('Error fetching active flags:', error);
      throw new Error('Failed to fetch active flags');
    }
  },

  /**
   * Get active flags for multiple products (for listing pages)
   */
  async getActiveFlagsForProducts(productIds: string[], date?: Date): Promise<Record<string, ProductFlagWithDetails[]>> {
    try {
      const checkDate = date || new Date();
      const dateString = checkDate.toISOString().split('T')[0];

      const flags = await db('product_flags')
        .select(
          'product_flags.*',
          'flags.name as flag_name',
          'flags.color as flag_color',
          'flags.icon as flag_icon'
        )
        .leftJoin('flags', 'product_flags.flag_id', 'flags.id')
        .whereIn('product_flags.product_id', productIds)
        .where('product_flags.active', true)
        .whereRaw('product_flags.start_date <= ?', [dateString])
        .whereRaw('product_flags.end_date >= ?', [dateString])
        .orderBy('product_flags.start_date', 'asc');

      // Group by product_id
      const flagsByProduct: Record<string, ProductFlagWithDetails[]> = {};
      flags.forEach((flag: ProductFlagWithDetails) => {
        if (!flagsByProduct[flag.product_id]) {
          flagsByProduct[flag.product_id] = [];
        }
        flagsByProduct[flag.product_id].push(flag);
      });

      return flagsByProduct;
    } catch (error: any) {
      logger.error('Error fetching active flags for products:', error);
      return {};
    }
  },

  /**
   * Update a product flag assignment
   */
  async updateFlag(id: string, data: Partial<CreateProductFlagDto>): Promise<ProductFlag> {
    try {
      // Validate dates if both are provided
      if (data.start_date && data.end_date) {
        const startDate = new Date(data.start_date);
        const endDate = new Date(data.end_date);

        if (endDate < startDate) {
          throw new Error('End date must be on or after start date');
        }
      }

      const [updated] = await db('product_flags')
        .where('id', id)
        .update({
          ...data,
          updated_at: new Date(),
        })
        .returning('*');

      if (!updated) {
        throw new Error('Product flag not found');
      }

      logger.info(`Product flag updated: ${id}`);
      return updated;
    } catch (error: any) {
      logger.error('Error updating product flag:', error);
      throw new Error(error.message || 'Failed to update product flag');
    }
  },

  /**
   * Delete a product flag assignment
   */
  async deleteFlag(id: string): Promise<void> {
    try {
      const deleted = await db('product_flags').where('id', id).del();

      if (!deleted) {
        throw new Error('Product flag not found');
      }

      logger.info(`Product flag deleted: ${id}`);
    } catch (error: any) {
      logger.error('Error deleting product flag:', error);
      throw new Error('Failed to delete product flag');
    }
  },

  /**
   * Delete all flags for a product
   */
  async deleteProductFlags(productId: string): Promise<void> {
    try {
      await db('product_flags').where('product_id', productId).del();
      logger.info(`All flags deleted for product: ${productId}`);
    } catch (error: any) {
      logger.error('Error deleting product flags:', error);
      throw new Error('Failed to delete product flags');
    }
  },
};

