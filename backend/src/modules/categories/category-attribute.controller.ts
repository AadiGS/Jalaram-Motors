import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../common/types';
import { categoryAttributeService } from './category-attribute.service';
import { successResponse, errorResponse } from '../../common/utils';
import { logger } from '../../common/logger';

export const categoryAttributeController = {
  /**
   * Create a new category attribute
   */
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const attribute = await categoryAttributeService.createAttribute(req.body);
      res.status(201).json(successResponse(attribute, 'Attribute created successfully'));
    } catch (error: any) {
      logger.error('Error in create attribute controller:', error);
      next(error);
    }
  },

  /**
   * Get all attributes for a category
   */
  async getByCategory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { categoryId } = req.params;
      const includeInactive = req.query.includeInactive === 'true';

      const attributes = await categoryAttributeService.getAttributesByCategory(
        categoryId,
        includeInactive
      );

      res.json(successResponse(attributes));
    } catch (error: any) {
      logger.error('Error in getByCategory controller:', error);
      next(error);
    }
  },

  /**
   * Get attributes with hierarchy (category + all parents)
   */
  async getWithHierarchy(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { categoryId } = req.params;
      const includeInactive = req.query.includeInactive === 'true';

      const hierarchy = await categoryAttributeService.getAttributesWithHierarchy(
        categoryId,
        includeInactive
      );

      res.json(successResponse(hierarchy));
    } catch (error: any) {
      logger.error('Error in getWithHierarchy controller:', error);
      next(error);
    }
  },

  /**
   * Get a single attribute by ID
   */
  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const attribute = await categoryAttributeService.getAttributeById(id);

      if (!attribute) {
        return res.status(404).json(errorResponse('Attribute not found'));
      }

      res.json(successResponse(attribute));
    } catch (error: any) {
      logger.error('Error in getById attribute controller:', error);
      next(error);
    }
  },

  /**
   * Update a category attribute
   */
  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const attribute = await categoryAttributeService.updateAttribute(id, req.body);
      res.json(successResponse(attribute, 'Attribute updated successfully'));
    } catch (error: any) {
      logger.error('Error in update attribute controller:', error);
      next(error);
    }
  },

  /**
   * Delete a category attribute
   */
  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await categoryAttributeService.deleteAttribute(id);
      res.json(successResponse(null, 'Attribute deleted successfully'));
    } catch (error: any) {
      logger.error('Error in delete attribute controller:', error);
      next(error);
    }
  },

  /**
   * Get listing attributes for a category (for product listing page)
   */
  async getListingAttributes(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { categoryId } = req.params;
      const attributes = await categoryAttributeService.getListingAttributes(categoryId);
      res.json(successResponse(attributes));
    } catch (error: any) {
      logger.error('Error in getListingAttributes controller:', error);
      next(error);
    }
  },

  /**
   * Get all filterable attributes (where allow_filter = true) across all categories
   * Optional query param: category_id - filter by specific category and its parents
   */
  async getFilterableAttributes(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const categoryId = req.query.category_id as string | undefined;
      const attributes = await categoryAttributeService.getFilterableAttributes(categoryId);
      res.json(successResponse(attributes));
    } catch (error: any) {
      logger.error('Error in getFilterableAttributes controller:', error);
      next(error);
    }
  },
};

