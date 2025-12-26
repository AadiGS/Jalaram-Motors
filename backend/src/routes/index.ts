import { Router } from 'express';
import { authLimiter, formLimiter, publicLimiter } from '../common/middleware/rate-limit';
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
import emiRoutes from './emi';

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
// Strict rate limiting for authentication endpoints (login, register, OTP)
router.use('/auth', authLimiter, authRoutes);
router.use('/admin-users', adminUserRoutes);

// Public read-heavy routes with lenient rate limiting
router.use('/categories', publicLimiter, categoryRoutes);
router.use('/products', publicLimiter, productRoutes);
router.use('/emi', publicLimiter, emiRoutes);
router.use('/', publicLimiter, dealerRoutes); // dealers and showrooms

// Form submission routes with moderate rate limiting
router.use('/enquiries', formLimiter, enquiryRoutes);
router.use('/testimonials', formLimiter, testimonialRoutes);

// Protected admin routes (API limiter from main.ts applies)
router.use('/users', userRoutes);
router.use('/flags', flagRoutes);
router.use('/settings', settingsRoutes);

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

