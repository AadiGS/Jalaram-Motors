import nodemailer from 'nodemailer';
import { db } from '../../common/database';
import { logger } from '../../common/logger';
import { appConfig } from '../../config/app.config';

export interface EnquiryData {
  product_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  message: string;
}

export const enquiryService = {
  async sendEnquiry(data: EnquiryData): Promise<void> {
    try {
      // Get settings for SMTP configuration
      const settings = await db('settings').first();
      
      if (!settings || !settings.enable_enquiry) {
        throw new Error('Enquiry system is not enabled');
      }

      if (!settings.smtp_host || !settings.smtp_user || !settings.smtp_password) {
        throw new Error('SMTP configuration is incomplete');
      }

      // Get product details
      const product = await db('products')
        .select(
          'products.*',
          'categories.name as category_name',
          'dealers.name as dealer_name',
          'dealers.contact_email as dealer_email'
        )
        .leftJoin('categories', 'products.category_id', 'categories.id')
        .leftJoin('dealers', 'products.dealer_id', 'dealers.id')
        .where('products.id', data.product_id)
        .first();

      if (!product) {
        throw new Error('Product not found');
      }

      // Get showroom emails from configured_enquiry_emails array
      const showrooms = await db('product_showrooms')
        .select('showrooms.configured_enquiry_emails')
        .leftJoin('showrooms', 'product_showrooms.showroom_id', 'showrooms.id')
        .where('product_showrooms.product_id', data.product_id)
        .where('showrooms.active', true);

      // Flatten the array of email arrays and filter out nulls
      const showroomEmails: string[] = [];
      showrooms.forEach(s => {
        if (s.configured_enquiry_emails && Array.isArray(s.configured_enquiry_emails)) {
          showroomEmails.push(...s.configured_enquiry_emails);
        }
      });

      // Create email recipients list
      const recipients: string[] = [];
      if (product.dealer_email) {
        recipients.push(product.dealer_email);
      }
      recipients.push(...showroomEmails);

      if (recipients.length === 0) {
        throw new Error('No recipient emails configured for this product');
      }

      // Create transporter
      const transporter = nodemailer.createTransport({
        host: settings.smtp_host,
        port: settings.smtp_port || 587,
        secure: settings.smtp_secure || false,
        auth: {
          user: settings.smtp_user,
          pass: settings.smtp_password,
        },
      });

      // Product URL
      const productUrl = `${appConfig.appUrl}/products/${product.id}`;

      // Email HTML
      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #3B82F6; color: white; padding: 20px; text-align: center; }
            .content { background: #f9f9f9; padding: 20px; border: 1px solid #ddd; }
            .product-info { background: white; padding: 15px; margin: 15px 0; border-left: 4px solid #3B82F6; }
            .customer-info { background: white; padding: 15px; margin: 15px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .button { display: inline-block; padding: 10px 20px; background: #3B82F6; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }
            table { width: 100%; }
            td { padding: 5px 0; }
            .label { font-weight: bold; width: 150px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🚗 New Product Enquiry</h1>
            </div>
            <div class="content">
              <h2>Product Details</h2>
              <div class="product-info">
                <table>
                  <tr>
                    <td class="label">Product:</td>
                    <td><strong>${product.title}</strong></td>
                  </tr>
                  <tr>
                    <td class="label">Category:</td>
                    <td>${product.category_name}</td>
                  </tr>
                  <tr>
                    <td class="label">SKU:</td>
                    <td>${product.sku || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td class="label">Price:</td>
                    <td>${product.price ? '₹' + product.price.toLocaleString('en-IN') : 'Contact for price'}</td>
                  </tr>
                </table>
                <a href="${productUrl}" class="button">View Product</a>
              </div>

              <h2>Customer Information</h2>
              <div class="customer-info">
                <table>
                  <tr>
                    <td class="label">Name:</td>
                    <td><strong>${data.customer_name}</strong></td>
                  </tr>
                  <tr>
                    <td class="label">Email:</td>
                    <td><a href="mailto:${data.customer_email}">${data.customer_email}</a></td>
                  </tr>
                  <tr>
                    <td class="label">Phone:</td>
                    <td><a href="tel:${data.customer_phone}">${data.customer_phone}</a></td>
                  </tr>
                  <tr>
                    <td class="label">Message:</td>
                    <td>${data.message}</td>
                  </tr>
                </table>
              </div>

              <p><strong>Action Required:</strong> Please contact the customer as soon as possible to discuss their enquiry.</p>
            </div>
            <div class="footer">
              <p>This is an automated email from your product catalog system.</p>
              <p>Product Link: <a href="${productUrl}">${productUrl}</a></p>
            </div>
          </div>
        </body>
        </html>
      `;

      // Send email
      const info = await transporter.sendMail({
        from: `"${settings.smtp_from_name || 'Product Catalog'}" <${settings.smtp_from_email || settings.smtp_user}>`,
        to: recipients.join(', '),
        subject: `New Enquiry: ${product.title} - ${data.customer_name}`,
        html: emailHtml,
      });

      logger.info(`Enquiry email sent: ${info.messageId}`);
      logger.info(`Recipients: ${recipients.join(', ')}`);
    } catch (error: any) {
      logger.error('Error sending enquiry email:', error);
      throw new Error(error.message || 'Failed to send enquiry');
    }
  },
};

