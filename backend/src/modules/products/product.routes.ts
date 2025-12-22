import { Router } from 'express';
import { productController } from './product.controller';
import { productMediaController, upload } from './product-media.controller';
import { productFlagController } from './product-flag.controller';
import { productLikesController } from './product-likes.controller';
import { authenticate, authorize, optionalAuthenticate } from '../../common/middleware/auth';

const router = Router();

// Public routes - no authentication required
router.get('/', productController.findAll);
router.get('/price-range', productController.getPriceRange);
// Product detail route with optional authentication (shows all for admin, filters for public)
router.get('/:id', optionalAuthenticate, productController.findById);

// Protected routes - require authentication
// Create product (admin/business user only)
router.post(
  '/',
  authenticate,
  authorize('SUPER_ADMIN', 'BUSINESS_USER', 'ADMIN', 'USER'),
  productController.create
);

// Update product (admin/business user only)
router.put(
  '/:id',
  authenticate,
  authorize('SUPER_ADMIN', 'BUSINESS_USER', 'ADMIN', 'USER'),
  productController.update
);

// Delete product (admin/business user only)
router.delete(
  '/:id',
  authenticate,
  authorize('SUPER_ADMIN', 'BUSINESS_USER', 'ADMIN', 'USER'),
  productController.remove
);

// Assign showrooms to product
router.post(
  '/:id/showrooms',
  authenticate,
  authorize('SUPER_ADMIN', 'BUSINESS_USER', 'ADMIN', 'USER'),
  productController.assignShowrooms
);

// Media routes
// Upload media for product
router.post(
  '/:id/media',
  authenticate,
  authorize('SUPER_ADMIN', 'BUSINESS_USER', 'ADMIN', 'USER'),
  upload.array('files', 10), // Max 10 files at once
  productMediaController.uploadMedia
);

// Get product media (public for frontend, all for admin)
router.get('/:id/media', productMediaController.getProductMedia);

// Update media (set default, active/inactive)
router.patch(
  '/:id/media/:mediaId',
  authenticate,
  authorize('SUPER_ADMIN', 'BUSINESS_USER', 'ADMIN', 'USER'),
  productMediaController.updateMedia
);

// Update media order (resequencing)
router.put(
  '/:id/media/order',
  authenticate,
  authorize('SUPER_ADMIN', 'BUSINESS_USER', 'ADMIN', 'USER'),
  productMediaController.updateMediaOrder
);

// Delete media
router.delete(
  '/:id/media/:mediaId',
  authenticate,
  authorize('SUPER_ADMIN', 'BUSINESS_USER', 'ADMIN', 'USER'),
  productMediaController.deleteMedia
);

// Flag routes
// Assign a flag to product with date range
router.post(
  '/:id/flags',
  authenticate,
  authorize('SUPER_ADMIN', 'BUSINESS_USER', 'ADMIN', 'USER'),
  productFlagController.assignFlag
);

// Get all flags for a product (admin - includes inactive and past/future)
router.get(
  '/:id/flags',
  authenticate,
  productFlagController.getProductFlags
);

// Get active flags for a product (public - only active flags for current date)
router.get('/:id/flags/active', productFlagController.getActiveFlags);

// Update a flag assignment
router.patch(
  '/:id/flags/:flagId',
  authenticate,
  authorize('SUPER_ADMIN', 'BUSINESS_USER', 'ADMIN', 'USER'),
  productFlagController.updateFlag
);

// Delete a flag assignment
router.delete(
  '/:id/flags/:flagId',
  authenticate,
  authorize('SUPER_ADMIN', 'BUSINESS_USER', 'ADMIN', 'USER'),
  productFlagController.deleteFlag
);

// Product likes routes (public - no authentication required)
router.post('/:id/like', productLikesController.likeProduct);
router.post('/:id/unlike', productLikesController.unlikeProduct);
router.get('/:id/likes', productLikesController.getLikeCount);

export default router;

