import { db } from '../../common/database';
import { logger } from '../../common/logger';

export interface Testimonial {
  id: string;
  customer_name: string;
  testimonial_text: string;
  customer_image_url?: string;
  display_order: number;
  active: boolean;
  created_at: Date;
  updated_at: Date;
}

export const testimonialService = {
  async createTestimonial(data: Partial<Testimonial>): Promise<Testimonial> {
    try {
      const [testimonial] = await db('testimonials')
        .insert({
          ...data,
          created_at: new Date(),
          updated_at: new Date(),
        })
        .returning('*');
      
      logger.info(`Testimonial created: ${testimonial.id}`);
      return testimonial;
    } catch (error: any) {
      logger.error('Error creating testimonial:', error);
      throw new Error('Failed to create testimonial');
    }
  },

  async getAllTestimonials(includeInactive = false): Promise<Testimonial[]> {
    try {
      let query = db('testimonials')
        .orderBy('display_order', 'asc')
        .orderBy('created_at', 'desc');

      if (!includeInactive) {
        query = query.where('active', true);
      }

      return await query;
    } catch (error: any) {
      logger.error('Error fetching testimonials:', error);
      throw new Error('Failed to fetch testimonials');
    }
  },

  async getTestimonialById(id: string): Promise<Testimonial | null> {
    try {
      const testimonial = await db('testimonials').where('id', id).first();
      return testimonial || null;
    } catch (error: any) {
      logger.error('Error fetching testimonial:', error);
      throw new Error('Failed to fetch testimonial');
    }
  },

  async updateTestimonial(id: string, data: Partial<Testimonial>): Promise<Testimonial> {
    try {
      const [testimonial] = await db('testimonials')
        .where('id', id)
        .update({
          ...data,
          updated_at: new Date(),
        })
        .returning('*');

      if (!testimonial) {
        throw new Error('Testimonial not found');
      }

      logger.info(`Testimonial updated: ${id}`);
      return testimonial;
    } catch (error: any) {
      logger.error('Error updating testimonial:', error);
      throw new Error('Failed to update testimonial');
    }
  },

  async deleteTestimonial(id: string): Promise<void> {
    try {
      const deleted = await db('testimonials').where('id', id).del();

      if (!deleted) {
        throw new Error('Testimonial not found');
      }

      logger.info(`Testimonial deleted: ${id}`);
    } catch (error: any) {
      logger.error('Error deleting testimonial:', error);
      throw new Error('Failed to delete testimonial');
    }
  },

  async reorderTestimonials(orderedIds: string[]): Promise<void> {
    try {
      // Update display_order for each testimonial
      await Promise.all(
        orderedIds.map((id, index) =>
          db('testimonials')
            .where('id', id)
            .update({ display_order: index })
        )
      );

      logger.info('Testimonials reordered successfully');
    } catch (error: any) {
      logger.error('Error reordering testimonials:', error);
      throw new Error('Failed to reorder testimonials');
    }
  },
};

