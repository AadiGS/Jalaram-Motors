import { db } from '../../common/database';
import { logger } from '../../common/logger';

export interface Settings {
  id: string;
  site_name: string;
  company_logo_url: string | null;
  carousel_enabled: boolean;
  carousel_delay_seconds: number;
  copyright_text: string;
  site_provider_name: string | null;
  site_provider_logo_url: string | null;
  site_provider_contact: {
    phone?: string;
    email?: string;
    website?: string;
  } | null;
  default_dealer_id: string | null;
  products_per_page: number;
  enable_product_likes: boolean;
  enable_testimonials: boolean;
  testimonial_delay_seconds: number;
  enable_welcome_popup: boolean;
  welcome_popup_image_url: string | null;
  enable_enquiry: boolean;
  smtp_host: string | null;
  smtp_port: number | null;
  smtp_secure: boolean;
  smtp_user: string | null;
  smtp_password: string | null;
  smtp_from_email: string | null;
  smtp_from_name: string | null;
  enable_watermark: boolean;
  watermark_text: string;
  watermark_position_horizontal: 'left' | 'center' | 'right';
  watermark_position_vertical: 'top' | 'center' | 'bottom';
  watermark_opacity: number;
  watermark_color: string;
  watermark_font_size: number;
  created_at: string;
  updated_at: string;
}

export const settingsService = {
  /**
   * Get site settings (always returns a single row)
   */
  async getSettings(): Promise<Settings> {
    try {
      const settings = await db('settings').first();
      
      if (!settings) {
        // If no settings exist, create default settings
        const [newSettings] = await db('settings').insert({
          site_name: 'Catalog Site',
          carousel_enabled: false,
          carousel_delay_seconds: 5,
          copyright_text: '© {YEAR} {SITE_NAME}. All rights reserved.',
          products_per_page: 15,
          enable_product_likes: false,
          enable_testimonials: false,
          testimonial_delay_seconds: 5,
          enable_welcome_popup: false,
          enable_enquiry: false,
          smtp_port: 587,
          smtp_secure: true,
          enable_watermark: false,
          watermark_text: 'Jalaram Motors',
          watermark_position_horizontal: 'right',
          watermark_position_vertical: 'bottom',
          watermark_opacity: 50,
          watermark_color: '#ffffff',
          watermark_font_size: 16,
        }).returning('*');
        
        return newSettings;
      }
      
      return settings;
    } catch (error: any) {
      logger.error('Error fetching settings:', error);
      throw new Error('Failed to fetch settings');
    }
  },

  /**
   * Update site settings
   */
  async updateSettings(updates: Partial<Settings>): Promise<Settings> {
    try {
      const settings = await this.getSettings();
      
      const [updated] = await db('settings')
        .where({ id: settings.id })
        .update({
          ...updates,
          updated_at: db.fn.now(),
        })
        .returning('*');
      
      logger.info('Settings updated successfully');
      return updated;
    } catch (error: any) {
      logger.error('Error updating settings:', error);
      throw new Error('Failed to update settings');
    }
  },
};

