import { Request, Response } from 'express';
import { productFlagService } from './product-flag.service';
import { logger } from '../../common/logger';

export const productFlagController = {
  /**
   * Assign a flag to a product
   * POST /api/products/:id/flags
   */
  async assignFlag(req: Request, res: Response) {
    try {
      const productId = req.params.id;
      const { flag_id, start_date, end_date, active } = req.body;

      if (!flag_id || !start_date || !end_date) {
        return res.status(400).json({
          success: false,
          message: 'flag_id, start_date, and end_date are required',
        });
      }

      const productFlag = await productFlagService.assignFlag({
        product_id: productId,
        flag_id,
        start_date,
        end_date,
        active,
      });

      res.status(201).json({
        success: true,
        message: 'Flag assigned successfully',
        data: productFlag,
      });
    } catch (error: any) {
      logger.error('Error in assignFlag controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to assign flag',
      });
    }
  },

  /**
   * Get all flags for a product
   * GET /api/products/:id/flags
   */
  async getProductFlags(req: Request, res: Response) {
    try {
      const productId = req.params.id;
      const flags = await productFlagService.getProductFlags(productId);

      res.json({
        success: true,
        data: flags,
      });
    } catch (error: any) {
      logger.error('Error in getProductFlags controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch product flags',
      });
    }
  },

  /**
   * Get active flags for a product (on current date or specified date)
   * GET /api/products/:id/flags/active?date=YYYY-MM-DD
   */
  async getActiveFlags(req: Request, res: Response) {
    try {
      const productId = req.params.id;
      const dateParam = req.query.date as string;
      const date = dateParam ? new Date(dateParam) : undefined;

      const flags = await productFlagService.getActiveFlags(productId, date);

      res.json({
        success: true,
        data: flags,
      });
    } catch (error: any) {
      logger.error('Error in getActiveFlags controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch active flags',
      });
    }
  },

  /**
   * Update a product flag assignment
   * PATCH /api/products/:id/flags/:flagId
   */
  async updateFlag(req: Request, res: Response) {
    try {
      const flagId = req.params.flagId;
      const updates = req.body;

      const updated = await productFlagService.updateFlag(flagId, updates);

      res.json({
        success: true,
        message: 'Flag updated successfully',
        data: updated,
      });
    } catch (error: any) {
      logger.error('Error in updateFlag controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to update flag',
      });
    }
  },

  /**
   * Delete a product flag assignment
   * DELETE /api/products/:id/flags/:flagId
   */
  async deleteFlag(req: Request, res: Response) {
    try {
      const flagId = req.params.flagId;

      await productFlagService.deleteFlag(flagId);

      res.json({
        success: true,
        message: 'Flag deleted successfully',
      });
    } catch (error: any) {
      logger.error('Error in deleteFlag controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to delete flag',
      });
    }
  },
};

