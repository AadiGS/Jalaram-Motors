import { db } from '../../common/database';
import { logger } from '../../common/logger';
import fs from 'fs';
import path from 'path';

interface ProductMedia {
  id: string;
  product_id: string;
  file_name: string;
  file_path: string;
  file_type: 'image' | 'video';
  mime_type: string;
  file_size: number;
  display_order: number;
  is_default: boolean;
  active: boolean;
  created_at: Date;
  updated_at: Date;
}

interface CreateMediaDto {
  product_id: string;
  file_name: string;
  file_path: string;
  file_type: 'image' | 'video';
  mime_type: string;
  file_size: number;
  display_order?: number;
  is_default?: boolean;
}

export const productMediaService = {
  async createMedia(data: CreateMediaDto): Promise<ProductMedia> {
    try {
      // If this is set as default, unset other defaults for this product
      if (data.is_default) {
        await db('product_media')
          .where('product_id', data.product_id)
          .update({ is_default: false });
      }

      // If no display_order provided, set it to the next available
      if (data.display_order === undefined) {
        const maxOrder = await db('product_media')
          .where('product_id', data.product_id)
          .max('display_order as max')
          .first();
        
        data.display_order = (maxOrder?.max || 0) + 1;
      }

      const [media] = await db('product_media')
        .insert({
          ...data,
          created_at: new Date(),
          updated_at: new Date(),
        })
        .returning('*');

      logger.info(`Media created for product: ${data.product_id}`);
      return media;
    } catch (error: any) {
      logger.error('Error creating product media:', error);
      throw new Error('Failed to create product media');
    }
  },

  async getProductMedia(productId: string, activeOnly: boolean = false): Promise<ProductMedia[]> {
    try {
      let query = db('product_media')
        .where('product_id', productId)
        .orderBy('display_order', 'asc');

      if (activeOnly) {
        query = query.where('active', true);
      }

      const media = await query;
      return media;
    } catch (error: any) {
      logger.error('Error fetching product media:', error);
      throw new Error('Failed to fetch product media');
    }
  },

  async getDefaultMedia(productId: string): Promise<ProductMedia | null> {
    try {
      const media = await db('product_media')
        .where('product_id', productId)
        .where('is_default', true)
        .where('active', true)
        .first();

      // If no default, return the first active media
      if (!media) {
        const firstMedia = await db('product_media')
          .where('product_id', productId)
          .where('active', true)
          .orderBy('display_order', 'asc')
          .first();
        
        return firstMedia || null;
      }

      return media;
    } catch (error: any) {
      logger.error('Error fetching default media:', error);
      return null;
    }
  },

  async updateMedia(id: string, data: Partial<ProductMedia>): Promise<ProductMedia> {
    try {
      // If setting as default, unset other defaults
      if (data.is_default) {
        const media = await db('product_media').where('id', id).first();
        if (media) {
          await db('product_media')
            .where('product_id', media.product_id)
            .whereNot('id', id)
            .update({ is_default: false });
        }
      }

      const [updated] = await db('product_media')
        .where('id', id)
        .update({
          ...data,
          updated_at: new Date(),
        })
        .returning('*');

      logger.info(`Media updated: ${id}`);
      return updated;
    } catch (error: any) {
      logger.error('Error updating product media:', error);
      throw new Error('Failed to update product media');
    }
  },

  async updateMediaOrder(productId: string, mediaIds: string[]): Promise<void> {
    try {
      // Update display_order for each media based on array position
      const updates = mediaIds.map((id, index) => 
        db('product_media')
          .where('id', id)
          .where('product_id', productId)
          .update({ 
            display_order: index,
            updated_at: new Date(),
          })
      );

      await Promise.all(updates);
      logger.info(`Media order updated for product: ${productId}`);
    } catch (error: any) {
      logger.error('Error updating media order:', error);
      throw new Error('Failed to update media order');
    }
  },

  async deleteMedia(id: string): Promise<void> {
    try {
      const media = await db('product_media').where('id', id).first();
      
      if (!media) {
        throw new Error('Media not found');
      }

      // Delete file from filesystem
      const fullPath = path.join(process.cwd(), '..', media.file_path);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
        logger.info(`Deleted file: ${fullPath}`);
      }

      // Delete from database
      await db('product_media').where('id', id).del();
      
      logger.info(`Media deleted: ${id}`);
    } catch (error: any) {
      logger.error('Error deleting product media:', error);
      throw new Error('Failed to delete product media');
    }
  },

  async deleteProductMedia(productId: string): Promise<void> {
    try {
      const media = await db('product_media').where('product_id', productId);
      
      // Delete all files
      for (const item of media) {
        const fullPath = path.join(process.cwd(), '..', item.file_path);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      }

      // Delete from database
      await db('product_media').where('product_id', productId).del();
      
      // Delete product folder
      const productFolder = path.join(process.cwd(), '..', 'media', 'products', productId);
      if (fs.existsSync(productFolder)) {
        fs.rmSync(productFolder, { recursive: true, force: true });
      }

      logger.info(`All media deleted for product: ${productId}`);
    } catch (error: any) {
      logger.error('Error deleting product media:', error);
      throw new Error('Failed to delete product media');
    }
  },

  // Ensure media directory exists
  ensureMediaDirectory(productId: string): string {
    const mediaDir = path.join(process.cwd(), 'media', 'products', productId);
    
    if (!fs.existsSync(mediaDir)) {
      fs.mkdirSync(mediaDir, { recursive: true });
      logger.info(`Created media directory: ${mediaDir}`);
    }

    return mediaDir;
  },
};

