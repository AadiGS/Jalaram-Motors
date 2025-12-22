import { Router } from 'express';
import { dealerController } from './dealer.controller';
import { authenticate, authorize } from '../../common/middleware/auth';

const router = Router();

// Public routes (unauthenticated - only active dealers/showrooms)
router.get('/dealers/public', dealerController.findAllDealers);
router.get('/dealers/public/:id', dealerController.findDealerById);
router.get('/showrooms/public', dealerController.findAllShowrooms);

// Admin routes (authenticated - all dealers/showrooms including inactive)
router.get('/dealers', authenticate, dealerController.findAllDealers);
router.get('/dealers/:id', authenticate, dealerController.findDealerById);
router.get('/showrooms', authenticate, dealerController.findAllShowrooms);
router.get('/showrooms/:id', authenticate, dealerController.findShowroomById);

// Protected routes (Admin only - Create/Update/Delete Dealers)
router.post(
  '/dealers',
  authenticate,
  authorize('SUPER_ADMIN', 'ADMIN'),
  dealerController.createDealer
);
router.put(
  '/dealers/:id',
  authenticate,
  authorize('SUPER_ADMIN', 'ADMIN'),
  dealerController.updateDealer
);
router.delete(
  '/dealers/:id',
  authenticate,
  authorize('SUPER_ADMIN', 'ADMIN'),
  dealerController.removeDealer
);

// Showroom routes (Admin and User can manage)
router.post(
  '/showrooms',
  authenticate,
  authorize('SUPER_ADMIN', 'BUSINESS_USER', 'ADMIN', 'USER'),
  dealerController.createShowroom
);
router.put(
  '/showrooms/:id',
  authenticate,
  authorize('SUPER_ADMIN', 'BUSINESS_USER', 'ADMIN', 'USER'),
  dealerController.updateShowroom
);
router.delete(
  '/showrooms/:id',
  authenticate,
  authorize('SUPER_ADMIN', 'BUSINESS_USER', 'ADMIN', 'USER'),
  dealerController.removeShowroom
);

export default router;

