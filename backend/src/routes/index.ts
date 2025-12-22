import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import adminUserRoutes from '../modules/auth/admin-user.routes';
import categoryRoutes from '../modules/categories/category.routes';
import productRoutes from '../modules/products/product.routes';
import dealerRoutes from '../modules/dealers/dealer.routes';
import userRoutes from '../modules/users/user.routes';
import flagRoutes from '../modules/flags/flag.routes';
import settingsRoutes from '../modules/settings/settings.routes';
import testimonialRoutes from '../modules/testimonials/testimonial.routes';
import enquiryRoutes from '../modules/enquiries/enquiry.routes';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// API routes
router.use('/auth', authRoutes);
router.use('/admin-users', adminUserRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/users', userRoutes);
router.use('/flags', flagRoutes);
router.use('/settings', settingsRoutes);
router.use('/testimonials', testimonialRoutes);
router.use('/enquiries', enquiryRoutes);
router.use('/', dealerRoutes); // dealers and showrooms

// API info
router.get('/', (req, res) => {
  res.json({
    message: 'Catalog API v1.0.0',
    documentation: '/api/docs',
    endpoints: {
      auth: '/api/auth',
      categories: '/api/categories',
      products: '/api/products',
      dealers: '/api/dealers',
      showrooms: '/api/showrooms',
      users: '/api/users',
      flags: '/api/flags',
      settings: '/api/settings',
      testimonials: '/api/testimonials',
    },
  });
});

export default router;

