import { Request, Response } from 'express';
import { settingsService } from './settings.service';
import { logger } from '../../common/logger';

export const settingsController = {
  /**
   * Get site settings (public endpoint)
   */
  async getSettings(req: Request, res: Response) {
    try {
      const settings = await settingsService.getSettings();
      
      res.json({
        success: true,
        data: settings,
      });
    } catch (error: any) {
      logger.error('Error in getSettings controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch settings',
      });
    }
  },

  /**
   * Update site settings (admin only)
   */
  async updateSettings(req: Request, res: Response) {
    try {
      const updates = req.body;
      
      // Validate allowed fields
      const allowedFields = [
        'site_name',
        'company_logo_url',
        'carousel_enabled',
        'carousel_delay_seconds',
        'copyright_text',
        'site_provider_name',
        'site_provider_logo_url',
        'site_provider_contact',
        'default_dealer_id',
        'products_per_page',
        'enable_product_likes',
        'enable_testimonials',
        'testimonial_delay_seconds',
        'enable_welcome_popup',
        'welcome_popup_image_url',
        'enable_enquiry',
        'smtp_host',
        'smtp_port',
        'smtp_secure',
        'smtp_user',
        'smtp_password',
        'smtp_from_email',
        'smtp_from_name',
        'enable_watermark',
        'watermark_text',
        'watermark_position_horizontal',
        'watermark_position_vertical',
        'watermark_opacity',
        'watermark_color',
        'watermark_font_size',
        'price_ranges',
      ];
      
      const filteredUpdates: any = {};
      for (const field of allowedFields) {
        if (updates[field] !== undefined) {
          filteredUpdates[field] = updates[field];
        }
      }
      
      const settings = await settingsService.updateSettings(filteredUpdates);
      
      res.json({
        success: true,
        data: settings,
        message: 'Settings updated successfully',
      });
    } catch (error: any) {
      logger.error('Error in updateSettings controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to update settings',
      });
    }
  },
};

