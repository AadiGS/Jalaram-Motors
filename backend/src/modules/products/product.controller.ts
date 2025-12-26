import { Request, Response } from 'express';
import { productService } from './product.service';
import { productAttributeService } from './product-attribute.service';
import { logger } from '../../common/logger';
import { AuthRequest } from '../../common/types';

export const productController = {
  async create(req: Request, res: Response) {
    try {
      const { attributes, ...productData } = req.body;      
      // Create product
      const product = await productService.createProduct(productData);      
      // Save attributes if provided
      if (attributes && Array.isArray(attributes) && attributes.length > 0) {
        await productAttributeService.saveProductAttributes(product.id, attributes);
      }
      
      // Fetch product with attributes
      const productWithAttributes = await productService.getProductById(product.id);
      const productAttributes = await productAttributeService.getProductAttributes(product.id);
      
      res.status(201).json({
        success: true,
        message: 'Product created successfully',
        data: {
          ...productWithAttributes,
          attributes: productAttributes,
        },
      });
    } catch (error: any) {      logger.error('Error in create product controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to create product',
      });
    }
  },

  async findAll(req: Request, res: Response) {
    try {      
      // DEBUG: Test direct query
      if (req.query.debug === 'true') {
        const { db } = require('../../common/database');
        const directResult = await db('products').select('*').limit(5);
        logger.info(`Direct query returned ${directResult.length} products`);
        
        const withJoins = await db('products')
          .select(
            'products.*',
            'categories.name as category_name',
            'dealers.name as dealer_name'
          )
          .leftJoin('categories', 'products.category_id', 'categories.id')
          .leftJoin('dealers', 'products.dealer_id', 'dealers.id')
          .limit(5);
        logger.info(`With joins returned ${withJoins.length} products`);
        
        return res.json({
          success: true,
          debug: true,
          directCount: directResult.length,
          withJoinsCount: withJoins.length,
          data: withJoins,
        });
      }

      // Check if request is authenticated (admin/business user) or public
      const authReq = req as AuthRequest;
      const isAuthenticated = !!authReq.user;
      
      // Check if request explicitly wants to exclude inactive (for public customer site)
      const excludeInactive = req.query.excludeInactiveCategories === 'true';

      // Extract attribute filters (params starting with attr_)
      const attributeFilters: Record<string, string> = {};
      Object.keys(req.query).forEach((key) => {
        if (key.startsWith('attr_')) {
          const attrSlug = key.substring(5); // Remove 'attr_' prefix
          const value = req.query[key] as string;
          if (value) {
            attributeFilters[attrSlug] = value;
          }
        }
      });

      const filters = {
        category_id: req.query.category_id as string,
        dealer_id: req.query.dealer_id as string,
        active: req.query.active === 'true' ? true : req.query.active === 'false' ? false : undefined,
        visibility: req.query.visibility as string,
        search: req.query.search as string,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 25,
        // Only exclude inactive categories if explicitly requested (for public customer site)
        // Admin panel will NOT set this, so it defaults to false (show all with inactive_reason)
        excludeInactiveCategories: excludeInactive,
        // Attribute filters (dynamic based on category attributes)
        attributeFilters: Object.keys(attributeFilters).length > 0 ? attributeFilters : undefined,
        // New filters for admin panel
        title: req.query.title as string,
        sku: req.query.sku as string,
        category_name: req.query.category_name as string,
        dealer_name: req.query.dealer_name as string,
        price_min: req.query.price_min ? parseFloat(req.query.price_min as string) : undefined,
        price_max: req.query.price_max ? parseFloat(req.query.price_max as string) : undefined,
        inventory_type: req.query.inventory_type as string,
        sort_by: req.query.sort_by as string,
        sort_order: (req.query.sort_order as 'asc' | 'desc') || 'desc',
      };

      const result = await productService.getAllProducts(filters);
      // For public requests, fetch listing attributes for each product
      if (!isAuthenticated) {
        const productsWithAttributes = await Promise.all(
          result.data.map(async (product) => {
            const listingAttributes = await productAttributeService.getListingAttributesForProduct(product.id);
            return {
              ...product,
              listing_attributes: listingAttributes,
            };
          })
        );

        res.json({
          success: true,
          data: productsWithAttributes,
          pagination: {
            total: result.total,
            page: result.page,
            limit: result.limit,
            totalPages: Math.ceil(result.total / result.limit),
          },
        });
      } else {
        res.json({
          success: true,
          data: result.data,
          pagination: {
            total: result.total,
            page: result.page,
            limit: result.limit,
            totalPages: Math.ceil(result.total / result.limit),
          },
        });
      }
    } catch (error: any) {
      logger.error('Error in findAll products controller:', error);
      logger.error('Error stack:', error.stack);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch products',
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      });
    }
  },

  async findById(req: Request, res: Response) {
    try {
      logger.info(`findById called for product: ${req.params.id}`);
      const product = await productService.getProductById(req.params.id);

      if (!product) {
        logger.warn(`Product not found in database: ${req.params.id}`);
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        });
      }

      // Check if request is authenticated
      const authReq = req as AuthRequest;
      const isAuthenticated = !!authReq.user;
      logger.info(`Request authenticated: ${isAuthenticated}, user: ${authReq.user ? authReq.user.userId : 'none'}`);

      // For public requests, hide inactive products
      // Note: Database field is 'active', not 'is_active'
      if (!isAuthenticated && !(product as any).active) {
        logger.warn(`Product is inactive, returning 404 for public request`);
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        });
      }

      // For public requests, check if product's category is active
      if (!isAuthenticated && product.category_id) {
        logger.info(`Checking category status for public request...`);
        const inactiveCategoryIds = await productService.getInactiveCategoryIds();
        logger.info(`Inactive category IDs: ${JSON.stringify(inactiveCategoryIds)}`);
        logger.info(`Product category ID: ${product.category_id}`);
        if (inactiveCategoryIds.includes(product.category_id)) {
          logger.warn(`Product category is inactive, returning 404`);
          return res.status(404).json({
            success: false,
            message: 'Product not found',
          });
        }
      }

      // Fetch product attributes
      const productAttributes = await productAttributeService.getProductAttributes(product.id);

      res.json({
        success: true,
        data: {
          ...product,
          attributes: productAttributes,
        },
      });
    } catch (error: any) {
      logger.error('Error in findById product controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch product',
      });
    }
  },

  async update(req: Request, res: Response) {
    try {
      const { attributes, ...productData } = req.body;
      
      // Update product
      const product = await productService.updateProduct(req.params.id, productData);

      // Update attributes if provided
      if (attributes && Array.isArray(attributes)) {
        await productAttributeService.saveProductAttributes(product.id, attributes);
      }

      // Fetch product with attributes
      const productAttributes = await productAttributeService.getProductAttributes(product.id);

      res.json({
        success: true,
        message: 'Product updated successfully',
        data: {
          ...product,
          attributes: productAttributes,
        },
      });
    } catch (error: any) {
      logger.error('Error in update product controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to update product',
      });
    }
  },

  async remove(req: Request, res: Response) {
    try {
      await productService.deleteProduct(req.params.id);

      res.json({
        success: true,
        message: 'Product deleted successfully',
      });
    } catch (error: any) {
      logger.error('Error in remove product controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to delete product',
      });
    }
  },

  async assignShowrooms(req: Request, res: Response) {
    try {
      const { showroomIds } = req.body;
      
      // Validate showroomIds is an array
      if (!Array.isArray(showroomIds)) {
        return res.status(400).json({
          success: false,
          message: 'showroomIds must be an array',
        });
      }
      
      await productService.assignShowrooms(req.params.id, showroomIds);

      res.json({
        success: true,
        message: 'Showrooms assigned successfully',
      });
    } catch (error: any) {
      logger.error('Error in assignShowrooms controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to assign showrooms',
        error: error.message,
      });
    }
  },

  async getPriceRange(req: Request, res: Response) {
    try {
      const { db } = require('../../common/database');
      const dealerId = req.query.dealer_id as string;
      const categoryId = req.query.category_id as string;
      const excludeInactive = req.query.excludeInactiveCategories === 'true';

      let query = db('products')
        .select(
          db.raw('MIN(price) as min'),
          db.raw('MAX(price) as max')
        )
        .where('products.active', true)
        .whereNotNull('price');

      if (dealerId) {
        query = query.where('products.dealer_id', dealerId);
      }

      if (categoryId) {
        query = query.where('products.category_id', categoryId);
      }

      if (excludeInactive) {
        query = query
          .join('categories', 'products.category_id', 'categories.id')
          .where('categories.active', true);
      }

      const result = await query.first();

      res.json({
        success: true,
        data: {
          min: result?.min || 0,
          max: result?.max || 10000000,
        },
      });
    } catch (error: any) {
      logger.error('Error in getPriceRange controller:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch price range',
      });
    }
  },
};

