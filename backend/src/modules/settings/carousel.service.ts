import { db } from '../../common/database';
import { logger } from '../../common/logger';

export interface CarouselImage {
  id: string;
  image_url: string;
  display_order: number;
  active: boolean;
  link_url: string | null;
  alt_text: string | null;
  created_at: string;
  updated_at: string;
}

export const carouselService = {
  /**
   * Get all carousel images (optionally only active ones)
   */
  async getCarouselImages(activeOnly: boolean = false): Promise<CarouselImage[]> {
    try {
      let query = db('carousel_images').orderBy('display_order', 'asc');
      
      if (activeOnly) {
        query = query.where('active', true);
      }
      
      const images = await query;
      return images;
    } catch (error: any) {
      logger.error('Error fetching carousel images:', error);
      throw new Error('Failed to fetch carousel images');
    }
  },

  /**
   * Get a single carousel image by ID
   */
  async getCarouselImageById(id: string): Promise<CarouselImage | null> {
    try {
      const image = await db('carousel_images').where({ id }).first();
      return image || null;
    } catch (error: any) {
      logger.error('Error fetching carousel image:', error);
      throw new Error('Failed to fetch carousel image');
    }
  },

  /**
   * Create a new carousel image
   */
  async createCarouselImage(data: Partial<CarouselImage>): Promise<CarouselImage> {
    try {
      const [image] = await db('carousel_images')
        .insert({
          image_url: data.image_url,
          display_order: data.display_order || 0,
          active: data.active !== undefined ? data.active : true,
          link_url: data.link_url || null,
          alt_text: data.alt_text || null,
        })
        .returning('*');
      
      logger.info(`Carousel image created: ${image.id}`);
      return image;
    } catch (error: any) {
      logger.error('Error creating carousel image:', error);
      throw new Error('Failed to create carousel image');
    }
  },

  /**
   * Update a carousel image
   */
  async updateCarouselImage(id: string, updates: Partial<CarouselImage>): Promise<CarouselImage> {
    try {
      const [updated] = await db('carousel_images')
        .where({ id })
        .update({
          ...updates,
          updated_at: db.fn.now(),
        })
        .returning('*');
      
      if (!updated) {
        throw new Error('Carousel image not found');
      }
      
      logger.info(`Carousel image updated: ${id}`);
      return updated;
    } catch (error: any) {
      logger.error('Error updating carousel image:', error);
      throw error;
    }
  },

  /**
   * Delete a carousel image
   */
  async deleteCarouselImage(id: string): Promise<void> {
    try {
      // Get the carousel image details first
      const image = await db('carousel_images').where({ id }).first();
      
      if (!image) {
        throw new Error('Carousel image not found');
      }

      // Delete the physical file from disk
      if (image.image_url) {
        const fs = require('fs');
        const path = require('path');
        
        // Extract file path from URL (e.g., /media/carousel/filename.jpg)
        const filePath = image.image_url.startsWith('/') ? image.image_url : `/${image.image_url}`;
        const fullPath = path.join(process.cwd(), '..', filePath);
        
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
          logger.info(`Deleted carousel file from disk: ${fullPath}`);
        }
      }

      // Delete the database record
      const deleted = await db('carousel_images').where({ id }).delete();
      
      if (!deleted) {
        throw new Error('Carousel image not found');
      }
      
      logger.info(`Carousel image deleted: ${id}`);
    } catch (error: any) {
      logger.error('Error deleting carousel image:', error);
      throw error;
    }
  },

  /**
   * Reorder carousel images
   */
  async reorderCarouselImages(imageIds: string[]): Promise<void> {
    try {
      await db.transaction(async (trx) => {
        for (let i = 0; i < imageIds.length; i++) {
          await trx('carousel_images')
            .where({ id: imageIds[i] })
            .update({ display_order: i, updated_at: db.fn.now() });
        }
      });
      
      logger.info('Carousel images reordered successfully');
    } catch (error: any) {
      logger.error('Error reordering carousel images:', error);
      throw new Error('Failed to reorder carousel images');
    }
  },
};

