import { Router } from 'express';
import { body, param } from 'express-validator';
import { CategoryController } from './category.controller';
import { categoryAttributeController } from './category-attribute.controller';
import { validate } from '../../common/middleware/validate';
import { authenticate, authorize } from '../../common/middleware/auth';
import { UserRole } from '../../common/types';

const router = Router();
const categoryController = new CategoryController();

// IMPORTANT: Specific routes MUST come before dynamic /:id routes
// Get all filterable attributes (public - for filter sidebar)
router.get(
  '/filterable-attributes',
  categoryAttributeController.getFilterableAttributes
);

// Public routes (unauthenticated - only active categories)
router.get('/public', categoryController.getAll.bind(categoryController));
router.get('/slug/:slug', categoryController.getBySlug.bind(categoryController));
router.get('/:id/hierarchy', categoryController.getHierarchy.bind(categoryController));

// Admin routes (authenticated - all categories including inactive)
router.get(
  '/',
  authenticate,
  categoryController.getAll.bind(categoryController)
);
router.get(
  '/:id',
  authenticate,
  categoryController.getById.bind(categoryController)
);
router.get(
  '/:id/children',
  authenticate,
  categoryController.getWithChildren.bind(categoryController)
);

// Protected routes (Admin only - Create/Update/Delete)
router.post(
  '/',
  authenticate,
  authorize(UserRole.SUPER_ADMIN, UserRole.BUSINESS_USER, UserRole.ADMIN, UserRole.USER),
  validate([
    body('name').notEmpty().withMessage('Name is required').trim(),
    body('description').optional().trim(),
    body('parent_category_id')
      .optional({ nullable: true, checkFalsy: true })
      .custom((value) => {
        if (!value || value === '') return true;
        // Check if it's a valid UUID
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        return uuidRegex.test(value);
      })
      .withMessage('Invalid parent category ID'),
    body('default_flags').optional().isArray().withMessage('Default flags must be an array'),
    body('active').optional().isBoolean().withMessage('Active must be a boolean'),
  ]),
  categoryController.create.bind(categoryController),
);

router.put(
  '/:id',
  authenticate,
  authorize(UserRole.SUPER_ADMIN, UserRole.BUSINESS_USER, UserRole.ADMIN, UserRole.USER),
  validate([
    param('id').isUUID().withMessage('Invalid category ID'),
    body('name').optional().notEmpty().withMessage('Name cannot be empty').trim(),
    body('description').optional().trim(),
    body('parent_category_id')
      .optional({ nullable: true, checkFalsy: true })
      .custom((value) => {
        if (!value || value === '') return true;
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        return uuidRegex.test(value);
      })
      .withMessage('Invalid parent category ID'),
    body('default_flags').optional().isArray().withMessage('Default flags must be an array'),
    body('active').optional().isBoolean().withMessage('Active must be a boolean'),
  ]),
  categoryController.update.bind(categoryController),
);

router.delete(
  '/:id',
  authenticate,
  authorize(UserRole.SUPER_ADMIN, UserRole.BUSINESS_USER, UserRole.ADMIN, UserRole.USER),
  validate([param('id').isUUID().withMessage('Invalid category ID')]),
  categoryController.delete.bind(categoryController),
);

// ========================================
// Category Attribute Routes
// ========================================

// Get attributes for a category (with hierarchy)
router.get(
  '/:categoryId/attributes/hierarchy',
  authenticate,
  validate([param('categoryId').isUUID().withMessage('Invalid category ID')]),
  categoryAttributeController.getWithHierarchy
);

// Get listing attributes for a category (public - for product listing page)
router.get(
  '/:categoryId/attributes/listing',
  validate([param('categoryId').isUUID().withMessage('Invalid category ID')]),
  categoryAttributeController.getListingAttributes
);

// Get all attributes for a category
router.get(
  '/:categoryId/attributes',
  authenticate,
  validate([param('categoryId').isUUID().withMessage('Invalid category ID')]),
  categoryAttributeController.getByCategory
);

// Create a new attribute for a category
router.post(
  '/:categoryId/attributes',
  authenticate,
  authorize(UserRole.SUPER_ADMIN, UserRole.BUSINESS_USER, UserRole.ADMIN, UserRole.USER),
  validate([
    param('categoryId').isUUID().withMessage('Invalid category ID'),
    body('name').notEmpty().withMessage('Attribute name is required').trim(),
    body('data_type')
      .isIn(['text', 'number', 'dropdown', 'boolean', 'date', 'textarea'])
      .withMessage('Invalid data type'),
    body('options').optional().isArray().withMessage('Options must be an array'),
    body('is_required').optional().isBoolean().withMessage('is_required must be a boolean'),
    body('show_in_listing').optional().isBoolean().withMessage('show_in_listing must be a boolean'),
    body('display_order').optional().isInt().withMessage('display_order must be an integer'),
    body('unit').optional().trim(),
  ]),
  categoryAttributeController.create
);

// Get a single attribute by ID
router.get(
  '/attributes/:id',
  authenticate,
  validate([param('id').isUUID().withMessage('Invalid attribute ID')]),
  categoryAttributeController.getById
);

// Update an attribute
router.put(
  '/attributes/:id',
  authenticate,
  authorize(UserRole.SUPER_ADMIN, UserRole.BUSINESS_USER, UserRole.ADMIN, UserRole.USER),
  validate([
    param('id').isUUID().withMessage('Invalid attribute ID'),
    body('name').optional().notEmpty().withMessage('Attribute name cannot be empty').trim(),
    body('data_type')
      .optional()
      .isIn(['text', 'number', 'dropdown', 'boolean', 'date', 'textarea'])
      .withMessage('Invalid data type'),
    body('options').optional().isArray().withMessage('Options must be an array'),
    body('is_required').optional().isBoolean().withMessage('is_required must be a boolean'),
    body('show_in_listing').optional().isBoolean().withMessage('show_in_listing must be a boolean'),
    body('display_order').optional().isInt().withMessage('display_order must be an integer'),
    body('unit').optional().trim(),
    body('active').optional().isBoolean().withMessage('active must be a boolean'),
  ]),
  categoryAttributeController.update
);

// Delete an attribute
router.delete(
  '/attributes/:id',
  authenticate,
  authorize(UserRole.SUPER_ADMIN, UserRole.BUSINESS_USER, UserRole.ADMIN, UserRole.USER),
  validate([param('id').isUUID().withMessage('Invalid attribute ID')]),
  categoryAttributeController.delete
);

export default router;

