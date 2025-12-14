import { Request, Response } from 'express';
import { dealerService } from './dealer.service';
import { logger } from '../../common/logger';
import { AuthRequest } from '../../common/types';

export const dealerController = {
  // Dealer controllers
  async createDealer(req: Request, res: Response) {
    try {
      const dealer = await dealerService.createDealer(req.body);
      
      res.status(201).json({
        success: true,
        message: 'Dealer created successfully',
        data: dealer,
      });
    } catch (error: any) {
      logger.error('Error in create dealer controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to create dealer',
      });
    }
  },

  async findAllDealers(req: Request, res: Response) {
    try {
      // Check if authenticated (admin sees all, public sees only active)
      const authReq = req as AuthRequest;
      const isAuthenticated = !!authReq.user;

      const filters = {
        active: isAuthenticated 
          ? (req.query.active === 'true' ? true : req.query.active === 'false' ? false : undefined)
          : true, // Public only sees active
      };

      const dealers = await dealerService.getAllDealers(filters);

      res.json({
        success: true,
        data: dealers,
      });
    } catch (error: any) {
      logger.error('Error in findAll dealers controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch dealers',
      });
    }
  },

  async findDealerById(req: Request, res: Response) {
    try {
      const dealer = await dealerService.getDealerById(req.params.id);

      if (!dealer) {
        return res.status(404).json({
          success: false,
          message: 'Dealer not found',
        });
      }

      res.json({
        success: true,
        data: dealer,
      });
    } catch (error: any) {
      logger.error('Error in findById dealer controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch dealer',
      });
    }
  },

  async updateDealer(req: Request, res: Response) {
    try {
      const dealer = await dealerService.updateDealer(req.params.id, req.body);

      res.json({
        success: true,
        message: 'Dealer updated successfully',
        data: dealer,
      });
    } catch (error: any) {
      logger.error('Error in update dealer controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to update dealer',
      });
    }
  },

  async removeDealer(req: Request, res: Response) {
    try {
      await dealerService.deleteDealer(req.params.id);

      res.json({
        success: true,
        message: 'Dealer deleted successfully',
      });
    } catch (error: any) {
      logger.error('Error in remove dealer controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to delete dealer',
      });
    }
  },

  // Showroom controllers
  async createShowroom(req: Request, res: Response) {
    try {
      const showroom = await dealerService.createShowroom(req.body);
      
      res.status(201).json({
        success: true,
        message: 'Showroom created successfully',
        data: showroom,
      });
    } catch (error: any) {
      logger.error('Error in create showroom controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to create showroom',
      });
    }
  },

  async findAllShowrooms(req: Request, res: Response) {
    try {
      // Check if authenticated (admin sees all, public sees only active)
      const authReq = req as AuthRequest;
      const isAuthenticated = !!authReq.user;

      const filters = {
        dealer_id: req.query.dealer_id as string,
        active: isAuthenticated 
          ? (req.query.active === 'true' ? true : req.query.active === 'false' ? false : undefined)
          : true, // Public only sees active
      };

      const showrooms = await dealerService.getAllShowrooms(filters);

      res.json({
        success: true,
        data: showrooms,
      });
    } catch (error: any) {
      logger.error('Error in findAll showrooms controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch showrooms',
      });
    }
  },

  async findShowroomById(req: Request, res: Response) {
    try {
      const showroom = await dealerService.getShowroomById(req.params.id);

      if (!showroom) {
        return res.status(404).json({
          success: false,
          message: 'Showroom not found',
        });
      }

      res.json({
        success: true,
        data: showroom,
      });
    } catch (error: any) {
      logger.error('Error in findById showroom controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch showroom',
      });
    }
  },

  async updateShowroom(req: Request, res: Response) {
    try {
      const showroom = await dealerService.updateShowroom(req.params.id, req.body);

      res.json({
        success: true,
        message: 'Showroom updated successfully',
        data: showroom,
      });
    } catch (error: any) {
      logger.error('Error in update showroom controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to update showroom',
      });
    }
  },

  async removeShowroom(req: Request, res: Response) {
    try {
      await dealerService.deleteShowroom(req.params.id);

      res.json({
        success: true,
        message: 'Showroom deleted successfully',
      });
    } catch (error: any) {
      logger.error('Error in remove showroom controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to delete showroom',
      });
    }
  },
};

