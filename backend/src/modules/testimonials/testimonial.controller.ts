import { Request, Response, NextFunction } from 'express';
import { testimonialService } from './testimonial.service';
import { successResponse } from '../../common/utils';
import { logger } from '../../common/logger';
import { AuthRequest } from '../../common/types';

export const testimonialController = {
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const testimonial = await testimonialService.createTestimonial(req.body);
      res.status(201).json(successResponse(testimonial, 'Testimonial created successfully'));
    } catch (error: any) {
      logger.error('Error in create testimonial controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to create testimonial',
      });
    }
  },

  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      // Check if request is authenticated (admin sees all, public sees only active)
      const authReq = req as AuthRequest;
      const includeInactive = !!authReq.user;
      
      const testimonials = await testimonialService.getAllTestimonials(includeInactive);
      res.json(successResponse(testimonials));
    } catch (error: any) {
      logger.error('Error in findAll testimonials controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch testimonials',
      });
    }
  },

  async findById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const testimonial = await testimonialService.getTestimonialById(id);

      if (!testimonial) {
        return res.status(404).json({
          success: false,
          message: 'Testimonial not found',
        });
      }

      res.json(successResponse(testimonial));
    } catch (error: any) {
      logger.error('Error in findById testimonial controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch testimonial',
      });
    }
  },

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const testimonial = await testimonialService.updateTestimonial(id, req.body);
      res.json(successResponse(testimonial, 'Testimonial updated successfully'));
    } catch (error: any) {
      logger.error('Error in update testimonial controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to update testimonial',
      });
    }
  },

  async remove(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await testimonialService.deleteTestimonial(id);
      res.json(successResponse(null, 'Testimonial deleted successfully'));
    } catch (error: any) {
      logger.error('Error in delete testimonial controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to delete testimonial',
      });
    }
  },

  async reorder(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { orderedIds } = req.body;
      
      if (!Array.isArray(orderedIds)) {
        return res.status(400).json({
          success: false,
          message: 'orderedIds must be an array',
        });
      }

      await testimonialService.reorderTestimonials(orderedIds);
      res.json(successResponse(null, 'Testimonials reordered successfully'));
    } catch (error: any) {
      logger.error('Error in reorder testimonials controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to reorder testimonials',
      });
    }
  },
};

