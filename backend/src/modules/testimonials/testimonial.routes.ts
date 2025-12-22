import { Router } from 'express';
import { testimonialController } from './testimonial.controller';
import { authenticate, authorize, optionalAuthenticate } from '../../common/middleware/auth';

const router = Router();

// Public route - get active testimonials (no auth required)
router.get('/', optionalAuthenticate, testimonialController.findAll);

// Admin routes (require authentication)
router.post(
  '/',
  authenticate,
  authorize('SUPER_ADMIN', 'BUSINESS_USER', 'ADMIN', 'USER'),
  testimonialController.create
);

router.get(
  '/:id',
  authenticate,
  testimonialController.findById
);

router.put(
  '/:id',
  authenticate,
  authorize('SUPER_ADMIN', 'BUSINESS_USER', 'ADMIN', 'USER'),
  testimonialController.update
);

router.delete(
  '/:id',
  authenticate,
  authorize('SUPER_ADMIN', 'BUSINESS_USER', 'ADMIN', 'USER'),
  testimonialController.remove
);

router.post(
  '/reorder',
  authenticate,
  authorize('SUPER_ADMIN', 'BUSINESS_USER', 'ADMIN', 'USER'),
  testimonialController.reorder
);

export default router;

