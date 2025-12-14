import { Request, Response } from 'express';
import { enquiryService } from './enquiry.service';
import { successResponse } from '../../common/utils';
import { logger } from '../../common/logger';

export const enquiryController = {
  async sendEnquiry(req: Request, res: Response) {
    try {
      const { product_id, customer_name, customer_email, customer_phone, message } = req.body;

      // Validation
      if (!product_id || !customer_name || !customer_email || !customer_phone) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields: product_id, customer_name, customer_email, customer_phone',
        });
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(customer_email)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid email address',
        });
      }

      // Phone validation (basic)
      const phoneRegex = /^[0-9+\-\s()]{10,}$/;
      if (!phoneRegex.test(customer_phone)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid phone number',
        });
      }

      await enquiryService.sendEnquiry({
        product_id,
        customer_name,
        customer_email,
        customer_phone,
        message: message || 'No additional message provided',
      });

      res.json(successResponse(
        null,
        'Enquiry sent successfully! We will contact you soon.'
      ));
    } catch (error: any) {
      logger.error('Error in sendEnquiry controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to send enquiry',
      });
    }
  },
};

