import { Router, Request, Response, NextFunction } from 'express';
import { authLimiter, formLimiter, publicLimiter } from '../common/middleware/rate-limit';
import { cacheMiddleware, invalidateCache } from '../common/middleware/cache';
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

/**
 * Middleware that clears the given cache prefix after any successful
 * write (POST / PUT / PATCH / DELETE) to the same route group.
 */
function bustCacheOnWrite(prefix: string) {
  return (_req: Request, res: Response, next: NextFunction) => {
    if (_req.method === 'GET') return next();

    const originalJson = res.json.bind(res);
    res.json = (body: any) => {
      if (res.statusCode < 400) invalidateCache(prefix);
      return originalJson(body);
    };
    next();
  };
}

// ── Health check ────────────────────────────────────────────────────────────
router.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), version: '1.0.0' });
});

// ── Authentication (strict limiter, no cache) ──────────────────────────────
router.use('/auth', authLimiter, authRoutes);
router.use('/admin-users', adminUserRoutes);

// ── Public read-heavy routes (rate limited + cached) ─────────────────────
//
//  Cache TTLs chosen based on how often data changes:
//    settings        5 min — only updated via admin panel
//    carousel        5 min — same
//    categories      5 min — rarely change
//    filterable-attrs 5 min — rarely change
//    testimonials   10 min — very stable
//    flags           5 min — rarely change
//    dealers/showrooms 5 min — rarely change
//    emi settings    5 min — rarely change
//    products        60 s  — updated more often, but still benefits from caching

router.use(
  '/settings',
  publicLimiter,
  bustCacheOnWrite('settings:'),
  cacheMiddleware(300, 'settings'),  // 5 min for GET, skipped for writes
  settingsRoutes,
);

router.use(
  '/categories',
  publicLimiter,
  bustCacheOnWrite('categories:'),
  cacheMiddleware(300, 'categories'),
  categoryRoutes,
);

router.use(
  '/testimonials',
  formLimiter,
  bustCacheOnWrite('testimonials:'),
  cacheMiddleware(600, 'testimonials'),  // 10 min
  testimonialRoutes,
);

router.use(
  '/flags',
  bustCacheOnWrite('flags:'),
  cacheMiddleware(300, 'flags'),
  flagRoutes,
);

// Dealers + showrooms share the same route file
router.use(
  '/',
  publicLimiter,
  bustCacheOnWrite('dealers:'),
  cacheMiddleware(300, 'dealers'),
  dealerRoutes,
);

router.use(
  '/emi',
  publicLimiter,
  bustCacheOnWrite('emi:'),
  cacheMiddleware(300, 'emi'),
  emiRoutes,
);

// Products: 60 s cache — fresh enough while still cutting load significantly
router.use(
  '/products',
  publicLimiter,
  bustCacheOnWrite('products:'),
  cacheMiddleware(60, 'products'),
  productRoutes,
);

// ── Form submission routes (moderate limiter, no cache) ────────────────────
router.use('/enquiries', formLimiter, enquiryRoutes);

// ── Protected admin routes (no cache needed — admin sees live data) ─────────
router.use('/users', userRoutes);

// ── API info ──────────────────────────────────────────────────────────────
router.get('/', (_req, res) => {
  res.json({
    message: 'Jalaram Motors API v1.0.0',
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
      emi: '/api/emi',
    },
  });
});

export default router;
