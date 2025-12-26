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
  enquiry_email_subject: string;
  enquiry_email_body: string;
  enquiry_thank_you_message: string;
  enable_watermark: boolean;
  watermark_text: string;
  watermark_position_horizontal: 'left' | 'center' | 'right';
  watermark_position_vertical: 'top' | 'center' | 'bottom';
  watermark_opacity: number;
  watermark_color: string;
  watermark_font_size: number;
  price_ranges: string;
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
          enquiry_email_subject: 'Product Enquiry: {PRODUCT_NAME}',
          enquiry_email_body: `<!DOCTYPE html>
<html>
<head><title>Product Enquiry</title></head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
  <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
    <h2 style="color: #2563eb;">New Product Enquiry</h2>
    <p>You have received a new enquiry for:</p>
    <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
      <a href="{PRODUCT_URL}" style="color: #2563eb; text-decoration: none; font-size: 16px; font-weight: bold;">{PRODUCT_NAME}</a>
    </div>
    <h3>Customer Details:</h3>
    <p><strong>Name:</strong> {CUSTOMER_NAME}</p>
    <p><strong>Email:</strong> {CUSTOMER_EMAIL}</p>
    <p><strong>Phone:</strong> {CUSTOMER_PHONE}</p>
    <p><strong>Message:</strong><br>{CUSTOMER_MESSAGE}</p>
  </div>
</body>
</html>`,
          enquiry_thank_you_message: 'Thank you for your enquiry! We will contact you soon.',
          enable_watermark: false,
          watermark_text: 'Jalaram Motors',
          watermark_position_horizontal: 'right',
          watermark_position_vertical: 'bottom',
          watermark_opacity: 50,
          watermark_color: '#ffffff',
          watermark_font_size: 16,
          price_ranges: JSON.stringify([
            { label: "Under ₹ 5 Lakh", value: 500000 },
            { label: "Under ₹ 10 Lakh", value: 1000000 },
            { label: "Under ₹ 20 Lakh", value: 2000000 },
            { label: "Under ₹ 50 Lakh", value: 5000000 },
            { label: "Above ₹ 1 Crore", value: 10000000 }
          ]),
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

