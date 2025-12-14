import { Request, Response } from 'express';
import { flagService } from './flag.service';
import { logger } from '../../common/logger';

export const flagController = {
  async getAllFlags(req: Request, res: Response) {
    try {
      const activeOnly = req.query.active === 'true';
      const flags = await flagService.getAllFlags(activeOnly);
      
      res.json({
        success: true,
        data: flags,
      });
    } catch (error: any) {
      logger.error('Error in getAllFlags:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch flags',
      });
    }
  },

  async getFlagById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const flag = await flagService.getFlagById(id);
      
      if (!flag) {
        return res.status(404).json({
          success: false,
          message: 'Flag not found',
        });
      }
      
      res.json({
        success: true,
        data: flag,
      });
    } catch (error: any) {
      logger.error('Error in getFlagById:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch flag',
      });
    }
  },

  async createFlag(req: Request, res: Response) {
    try {
      const flag = await flagService.createFlag(req.body);
      
      res.status(201).json({
        success: true,
        data: flag,
        message: 'Flag created successfully',
      });
    } catch (error: any) {
      logger.error('Error in createFlag:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to create flag',
      });
    }
  },

  async updateFlag(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const flag = await flagService.updateFlag(id, req.body);
      
      res.json({
        success: true,
        data: flag,
        message: 'Flag updated successfully',
      });
    } catch (error: any) {
      logger.error('Error in updateFlag:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to update flag',
      });
    }
  },

  async deleteFlag(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await flagService.deleteFlag(id);
      
      res.json({
        success: true,
        message: 'Flag deleted successfully',
      });
    } catch (error: any) {
      logger.error('Error in deleteFlag:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to delete flag',
      });
    }
  },
};
