import { Request, Response } from 'express';
import { carouselService } from './carousel.service';
import { logger } from '../../common/logger';

export const carouselController = {
  /**
   * Get all carousel images
   */
  async getAll(req: Request, res: Response) {
    try {
      const activeOnly = req.query.activeOnly === 'true';
      const images = await carouselService.getCarouselImages(activeOnly);
      
      res.json({
        success: true,
        data: images,
      });
    } catch (error: any) {
      logger.error('Error in getAll carousel controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch carousel images',
      });
    }
  },

  /**
   * Get a single carousel image by ID
   */
  async getById(req: Request, res: Response) {
    try {
      const image = await carouselService.getCarouselImageById(req.params.id);
      
      if (!image) {
        return res.status(404).json({
          success: false,
          message: 'Carousel image not found',
        });
      }
      
      res.json({
        success: true,
        data: image,
      });
    } catch (error: any) {
      logger.error('Error in getById carousel controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch carousel image',
      });
    }
  },

  /**
   * Create a new carousel image
   */
  async create(req: Request, res: Response) {
    try {
      const image = await carouselService.createCarouselImage(req.body);
      
      res.status(201).json({
        success: true,
        data: image,
        message: 'Carousel image created successfully',
      });
    } catch (error: any) {
      logger.error('Error in create carousel controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to create carousel image',
      });
    }
  },

  /**
   * Update a carousel image
   */
  async update(req: Request, res: Response) {
    try {
      const image = await carouselService.updateCarouselImage(req.params.id, req.body);
      
      res.json({
        success: true,
        data: image,
        message: 'Carousel image updated successfully',
      });
    } catch (error: any) {
      logger.error('Error in update carousel controller:', error);
      const status = error.message === 'Carousel image not found' ? 404 : 500;
      res.status(status).json({
        success: false,
        message: error.message || 'Failed to update carousel image',
      });
    }
  },

  /**
   * Delete a carousel image
   */
  async delete(req: Request, res: Response) {
    try {
      await carouselService.deleteCarouselImage(req.params.id);
      
      res.json({
        success: true,
        message: 'Carousel image deleted successfully',
      });
    } catch (error: any) {
      logger.error('Error in delete carousel controller:', error);
      const status = error.message === 'Carousel image not found' ? 404 : 500;
      res.status(status).json({
        success: false,
        message: error.message || 'Failed to delete carousel image',
      });
    }
  },

  /**
   * Reorder carousel images
   */
  async reorder(req: Request, res: Response) {
    try {
      const { imageIds } = req.body;
      
      if (!Array.isArray(imageIds)) {
        return res.status(400).json({
          success: false,
          message: 'imageIds must be an array',
        });
      }
      
      await carouselService.reorderCarouselImages(imageIds);
      
      res.json({
        success: true,
        message: 'Carousel images reordered successfully',
      });
    } catch (error: any) {
      logger.error('Error in reorder carousel controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to reorder carousel images',
      });
    }
  },
};

