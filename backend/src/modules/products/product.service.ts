import { db } from '../../common/database';
import { Product, Category, Dealer, Showroom } from '../../common/types';
import { generateSlug } from '../../common/utils';
import { logger } from '../../common/logger';

// Helper function to get all inactive category IDs including their children
async function getInactiveCategoryIds(): Promise<string[]> {
  const allCategories = await db<Category>('categories').select('*');
  const inactiveCategoryIds = new Set<string>();
  
  // First, add all directly inactive categories
  allCategories.forEach(cat => {
    if (!cat.active) {
      inactiveCategoryIds.add(cat.id);
    }
  });
  
  // Then, recursively add all children of inactive categories
  const addChildrenRecursively = (parentId: string) => {
    allCategories.forEach(cat => {
      if (cat.parent_category_id === parentId && !inactiveCategoryIds.has(cat.id)) {
        inactiveCategoryIds.add(cat.id);
        addChildrenRecursively(cat.id);
      }
    });
  };
  
  // For each inactive category, add all its descendants
  Array.from(inactiveCategoryIds).forEach(catId => {
    addChildrenRecursively(catId);
  });
  
  return Array.from(inactiveCategoryIds);
}

// Helper function to get all inactive dealer and showroom IDs
async function getInactiveDealerAndShowroomIds(): Promise<{ dealerIds: string[], showroomIds: string[] }> {
  const allDealers = await db<Dealer>('dealers').select('*');
  const allShowrooms = await db<Showroom>('showrooms').select('*');
  
  const inactiveDealerIds = new Set<string>();
  const inactiveShowroomIds = new Set<string>();
  
  // Add all directly inactive dealers
  allDealers.forEach(dealer => {
    if (!dealer.active) {
      inactiveDealerIds.add(dealer.id);
    }
  });
  
  // Add all showrooms of inactive dealers + directly inactive showrooms
  allShowrooms.forEach(showroom => {
    if (!showroom.active || inactiveDealerIds.has(showroom.dealer_id)) {
      inactiveShowroomIds.add(showroom.id);
    }
  });
  
  return {
    dealerIds: Array.from(inactiveDealerIds),
    showroomIds: Array.from(inactiveShowroomIds)
  };
}

// Helper function to check if EMI is disabled in category hierarchy
async function isCategoryEmiDisabled(categoryId: string): Promise<boolean> {
  let currentId: string | null = categoryId;
  
  while (currentId) {
    const category: any = await db('categories')
      .select('emi_not_available', 'parent_category_id')
      .where('id', currentId)
      .first();
    
    if (!category) break;
    
    if (category.emi_not_available === true) {
      return true;
    }
    
    currentId = category.parent_category_id || null;
  }
  
  return false;
}

export const productService = {
  // Export the helper functions
  getInactiveCategoryIds,
  getInactiveDealerAndShowroomIds,
  isCategoryEmiDisabled,

  async createProduct(data: Partial<Product>): Promise<Product> {
    try {
      const [product] = await db('products')
        .insert({
          ...data,
          created_at: new Date(),
          updated_at: new Date(),
        })
        .returning('*');
      
      logger.info(`Product created: ${product.id}`);
      return product;
    } catch (error: any) {
      logger.error('Error creating product:', error);
      throw new Error('Failed to create product');
    }
  },

  async getAllProducts(filters?: {
    category_id?: string;
    dealer_id?: string;
    active?: boolean;
    visibility?: string;
    search?: string;
    page?: number;
    limit?: number;
    excludeInactiveCategories?: boolean; // New filter for public routes
    attributeFilters?: Record<string, string>; // Dynamic attribute filters (slug => value)
    // New filters for admin panel
    title?: string;
    sku?: string;
    category_name?: string;
    dealer_name?: string;
    price_min?: number;
    price_max?: number;
    inventory_type?: string;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
  }): Promise<{ data: Product[]; total: number; page: number; limit: number }> {
    try {
      logger.info(`getAllProducts called with filters: ${JSON.stringify(filters)}`);
      
      const page = filters?.page || 1;
      const limit = filters?.limit || 25;
      const offset = (page - 1) * limit;
      
      logger.info(`Pagination: page=${page}, limit=${limit}, offset=${offset}`);

      let query = db('products')
        .select(
          'products.*',
          'categories.name as category_name',
          'dealers.name as dealer_name',
          'categories.active as category_active',
          'dealers.active as dealer_active'
        )
        .leftJoin('categories', 'products.category_id', 'categories.id')
        .leftJoin('dealers', 'products.dealer_id', 'dealers.id');
      
      logger.info(`Base query created`);

      // For public routes, exclude products from inactive categories/dealers
      // For admin routes, we'll show all products and mark them with inactive reasons
      if (filters?.excludeInactiveCategories) {
        const inactiveCategoryIds = await getInactiveCategoryIds();
        if (inactiveCategoryIds.length > 0) {
          query = query.whereNotIn('products.category_id', inactiveCategoryIds);
        }
        
        // Also exclude products from inactive dealers
        const { dealerIds } = await getInactiveDealerAndShowroomIds();
        if (dealerIds.length > 0) {
          query = query.whereNotIn('products.dealer_id', dealerIds);
        }
      }

      if (filters?.category_id) {
        query = query.where('products.category_id', filters.category_id);
      }

      if (filters?.dealer_id) {
        query = query.where('products.dealer_id', filters.dealer_id);
      }

      if (filters?.active !== undefined) {
        query = query.where('products.active', filters.active);
      }

      if (filters?.visibility) {
        query = query.where('products.visibility', filters.visibility);
      }

      if (filters?.search) {
        const searchTerm = filters.search;
        
        // Get product IDs that match attribute values
        const matchingProductIds = await db('product_attributes')
          .select('product_id')
          .where('value', 'ilike', `%${searchTerm}%`)
          .pluck('product_id');
        
        query = query.where((builder) => {
          builder
            .where('products.title', 'ilike', `%${searchTerm}%`)
            .orWhere('products.sku', 'ilike', `%${searchTerm}%`)
            .orWhere('products.short_description', 'ilike', `%${searchTerm}%`)
            .orWhere('products.long_description', 'ilike', `%${searchTerm}%`);
          
          // Include products that match attribute values
          if (matchingProductIds.length > 0) {
            builder.orWhereIn('products.id', matchingProductIds);
          }
        });
      }

      // Individual column filters (contains search)
      if (filters?.title) {
        query = query.where('products.title', 'ilike', `%${filters.title}%`);
      }

      if (filters?.sku) {
        query = query.where('products.sku', 'ilike', `%${filters.sku}%`);
      }

      if (filters?.category_name) {
        query = query.where('categories.name', 'ilike', `%${filters.category_name}%`);
      }

      if (filters?.dealer_name) {
        query = query.where('dealers.name', 'ilike', `%${filters.dealer_name}%`);
      }

      // Price filtering: Check both price and discounted_price, prioritize discounted_price
      // When price filter is active, exclude products with non-numeric prices
      // When no price filter, include all products (text prices are allowed)
      if (filters?.price_min !== undefined || filters?.price_max !== undefined) {
        const regexPattern = '^[0-9]+(\\.[0-9]+)?';
        
        if (filters?.price_min !== undefined && filters?.price_max !== undefined) {
          query = query.whereRaw(`
            COALESCE(
              CASE WHEN products.discounted_price::text ~ ? 
                THEN CAST(products.discounted_price AS NUMERIC) 
                ELSE NULL 
              END,
              CASE WHEN products.price::text ~ ? 
                THEN CAST(products.price AS NUMERIC) 
                ELSE NULL 
              END
            ) BETWEEN ? AND ?
          `, [regexPattern, regexPattern, filters.price_min, filters.price_max]);
        } else if (filters?.price_min !== undefined) {
          query = query.whereRaw(`
            COALESCE(
              CASE WHEN products.discounted_price::text ~ ? 
                THEN CAST(products.discounted_price AS NUMERIC) 
                ELSE NULL 
              END,
              CASE WHEN products.price::text ~ ? 
                THEN CAST(products.price AS NUMERIC) 
                ELSE NULL 
              END
            ) >= ?
          `, [regexPattern, regexPattern, filters.price_min]);
        } else if (filters?.price_max !== undefined) {
          query = query.whereRaw(`
            COALESCE(
              CASE WHEN products.discounted_price::text ~ ? 
                THEN CAST(products.discounted_price AS NUMERIC) 
                ELSE NULL 
              END,
              CASE WHEN products.price::text ~ ? 
                THEN CAST(products.price AS NUMERIC) 
                ELSE NULL 
              END
            ) <= ?
          `, [regexPattern, regexPattern, filters.price_max]);
        }
      }

      if (filters?.inventory_type) {
        query = query.where('products.inventory_type', 'ilike', `%${filters.inventory_type}%`);
      }

      // Attribute filters (dynamic based on category attributes)
      if (filters?.attributeFilters && Object.keys(filters.attributeFilters).length > 0) {
        // Get attribute IDs for the given slugs
        const slugs = Object.keys(filters.attributeFilters);
        const attributes = await db('category_attributes')
          .select('id', 'slug')
          .whereIn('slug', slugs);
        
        // For each attribute filter, find products that have matching values
        for (const slug of slugs) {
          const filterValue = filters.attributeFilters[slug];
          const attribute = attributes.find(attr => attr.slug === slug);
          
          if (attribute) {
            // Get product IDs that have this attribute with the specified value
            const matchingProductIds = await db('product_attributes')
              .select('product_id')
              .where('attribute_id', attribute.id)
              .where('value', filterValue)
              .pluck('product_id');
            
            // Filter products to only include those with this attribute value
            if (matchingProductIds.length > 0) {
              query = query.whereIn('products.id', matchingProductIds);
            } else {
              // If no products match this filter, return empty result
              query = query.where('products.id', null);
            }
          }
        }
      }

      // For count query, we need to use a simpler select to avoid GROUP BY issues
      const countQuery = query.clone().clearSelect().count('products.id as count');
      
      // Log the SQL query for debugging
      logger.info(`Count SQL: ${JSON.stringify(countQuery.toSQL())}`);
      
      const countResult = await countQuery;
      const total = countResult && countResult[0] ? parseInt(String((countResult[0] as any).count), 10) : 0;
      
      logger.info(`Products query - Total: ${total}, Page: ${page}, Limit: ${limit}, excludeInactiveCategories: ${filters?.excludeInactiveCategories}`);

      // Sorting
      const sortBy = filters?.sort_by || 'created_at';
      const sortOrder = filters?.sort_order || 'desc';
      
      // Map frontend column names to database columns
      const sortColumnMap: Record<string, string> = {
        'title': 'products.title',
        'sku': 'products.sku',
        'category': 'categories.name',
        'dealer': 'dealers.name',
        'price': 'products.price',
        'active': 'products.active',
        'created_at': 'products.created_at',
        'inventory_type': 'products.inventory_type',
      };

      const sortColumn = sortColumnMap[sortBy] || 'products.created_at';

      const products = await query
        .orderBy(sortColumn, sortOrder)
        .limit(limit)
        .offset(offset);

      logger.info(`Fetched ${products.length} products from database`);

      // For admin panel, add inactive reasons
      if (!filters?.excludeInactiveCategories && products.length > 0) {
        try {
          logger.info('Adding inactive reasons...');
          const inactiveCategoryIds = await getInactiveCategoryIds();
          const allCategories = await db<Category>('categories').select('id', 'name', 'active', 'parent_category_id');
          const { dealerIds: inactiveDealerIds } = await getInactiveDealerAndShowroomIds();

          // Helper to find which category in hierarchy is inactive
          const findInactiveCategoryInHierarchy = (categoryId: string): string | null => {
            const category = allCategories.find(c => c.id === categoryId);
            if (!category) return null;
            
            if (!category.active) {
              return category.name;
            }
            
            if (category.parent_category_id) {
              return findInactiveCategoryInHierarchy(category.parent_category_id);
            }
            
            return null;
          };

          // Add inactive_reason, default_media, and active_flags to each product
          const today = new Date().toISOString().split('T')[0];
          const productsWithReasons = await Promise.all(products.map(async (product: any) => {
            const reasons: string[] = [];
            
            if (!product.active) {
              reasons.push('Product is inactive');
            }
            
            if (inactiveCategoryIds.includes(product.category_id)) {
              const inactiveCategoryName = findInactiveCategoryInHierarchy(product.category_id);
              if (inactiveCategoryName) {
                reasons.push(`Category "${inactiveCategoryName}" is inactive`);
              }
            }
            
            if (inactiveDealerIds.includes(product.dealer_id)) {
              const dealerName = product.dealer_name || 'Unknown Dealer';
              reasons.push(`Dealer "${dealerName}" is inactive`);
            }

            // Get default media for thumbnail
            const defaultMedia = await db('product_media')
              .where('product_id', product.id)
              .where('is_default', true)
              .where('active', true)
              .first();
            
            // If no default, get first active media
            const thumbnailMedia = defaultMedia || await db('product_media')
              .where('product_id', product.id)
              .where('active', true)
              .orderBy('display_order', 'asc')
              .first();

            // Get active flags for today
            const activeFlags = await db('product_flags')
              .select(
                'product_flags.*',
                'flags.name as flag_name',
                'flags.slug as flag_slug',
                'flags.color as flag_color',
                'flags.icon as flag_icon'
              )
              .leftJoin('flags', 'product_flags.flag_id', 'flags.id')
              .where('product_flags.product_id', product.id)
              .where('product_flags.active', true)
              .where('flags.active', true)
              .whereRaw('product_flags.start_date <= ?', [today])
              .whereRaw('product_flags.end_date >= ?', [today])
              .orderBy('product_flags.start_date', 'asc');

            // Check if EMI is disabled in category hierarchy
            const categoryEmiDisabled = await isCategoryEmiDisabled(product.category_id);

            return {
              ...product,
              inactive_reason: reasons.length > 0 ? reasons.join(', ') : null,
              default_media: thumbnailMedia || null,
              active_flags: activeFlags,
              category_emi_disabled: categoryEmiDisabled,
            };
          }));

          logger.info('Inactive reasons added successfully');
          return {
            data: productsWithReasons,
            total,
            page,
            limit,
          };
        } catch (reasonError: any) {
          logger.error('Error adding inactive reasons:', reasonError);
          // Return products without inactive reasons if there's an error
        }
      }

      // Add default media and active flags to all products
      const today = new Date().toISOString().split('T')[0];
      const productsWithMedia = await Promise.all(products.map(async (product: any) => {
        const defaultMedia = await db('product_media')
          .where('product_id', product.id)
          .where('is_default', true)
          .where('active', true)
          .first();
        
        const thumbnailMedia = defaultMedia || await db('product_media')
          .where('product_id', product.id)
          .where('active', true)
          .orderBy('display_order', 'asc')
          .first();

        // Get active flags for today
        const activeFlags = await db('product_flags')
          .select(
            'product_flags.*',
            'flags.name as flag_name',
            'flags.slug as flag_slug',
            'flags.color as flag_color',
            'flags.icon as flag_icon'
          )
          .leftJoin('flags', 'product_flags.flag_id', 'flags.id')
          .where('product_flags.product_id', product.id)
          .where('product_flags.active', true)
          .where('flags.active', true)
          .whereRaw('product_flags.start_date <= ?', [today])
          .whereRaw('product_flags.end_date >= ?', [today])
          .orderBy('product_flags.start_date', 'asc');

        // Check if EMI is disabled in category hierarchy
        const categoryEmiDisabled = await isCategoryEmiDisabled(product.category_id);

        return {
          ...product,
          default_media: thumbnailMedia || null,
          active_flags: activeFlags,
          category_emi_disabled: categoryEmiDisabled,
        };
      }));

      return {
        data: productsWithMedia,
        total,
        page,
        limit,
      };
    } catch (error: any) {
      logger.error('Error fetching products:', error);
      logger.error('Error message:', error.message);
      logger.error('Error stack:', error.stack);
      throw error; // Re-throw the original error instead of wrapping it
    }
  },

  async getProductById(id: string): Promise<Product | null> {
    try {
      const product = await db('products')
        .select(
          'products.*',
          'categories.name as category_name',
          'dealers.name as dealer_name'
        )
        .leftJoin('categories', 'products.category_id', 'categories.id')
        .leftJoin('dealers', 'products.dealer_id', 'dealers.id')
        .where('products.id', id)
        .first();

      if (product) {
        // Get associated media from product_media table
        const media = await db('product_media')
          .where('product_id', id)
          .orderBy('display_order', 'asc');
        product.media = media;

        // Get default/thumbnail media
        const defaultMedia = await db('product_media')
          .where('product_id', id)
          .where('is_default', true)
          .where('active', true)
          .first();
        product.default_media = defaultMedia || (media.find((m: any) => m.active) || null);

        // Get associated showrooms
        const showrooms = await db('product_showrooms')
          .select('showrooms.*')
          .join('showrooms', 'product_showrooms.showroom_id', 'showrooms.id')
          .where('product_showrooms.product_id', id);
        product.showrooms = showrooms;

        // Get active flags for today
        const today = new Date().toISOString().split('T')[0];
        const activeFlags = await db('product_flags')
          .select(
            'product_flags.*',
            'flags.name as flag_name',
            'flags.slug as flag_slug',
            'flags.color as flag_color',
            'flags.icon as flag_icon'
          )
          .leftJoin('flags', 'product_flags.flag_id', 'flags.id')
          .where('product_flags.product_id', id)
          .where('product_flags.active', true)
          .where('flags.active', true)
          .whereRaw('product_flags.start_date <= ?', [today])
          .whereRaw('product_flags.end_date >= ?', [today])
          .orderBy('product_flags.start_date', 'asc');
        product.active_flags = activeFlags;
      }

      return product || null;
    } catch (error: any) {
      logger.error('Error fetching product by ID:', error);
      throw new Error('Failed to fetch product');
    }
  },

  async updateProduct(id: string, data: Partial<Product>): Promise<Product> {
    try {
      const [product] = await db('products')
        .where('id', id)
        .update({
          ...data,
          updated_at: new Date(),
        })
        .returning('*');

      if (!product) {
        throw new Error('Product not found');
      }

      logger.info(`Product updated: ${id}`);
      return product;
    } catch (error: any) {
      logger.error('Error updating product:', error);
      throw new Error('Failed to update product');
    }
  },

  async deleteProduct(id: string): Promise<void> {
    try {
      // First, get the product details
      const product = await db('products')
        .select('products.*', 'categories.name as category_name')
        .leftJoin('categories', 'products.category_id', 'categories.id')
        .where('products.id', id)
        .first();

      if (!product) {
        throw new Error('Product not found');
      }

      // Store product metadata in all enquiries for this product
      await db('enquiries')
        .where('product_id', id)
        .update({
          product_meta: JSON.stringify({
            title: product.title,
            sku: product.sku,
            price: product.price,
            discounted_price: product.discounted_price,
            category_name: product.category_name,
            deleted_at: new Date().toISOString(),
          }),
        });

      // Delete physical media files from disk
      const { productMediaService } = require('./product-media.service');
      await productMediaService.deleteProductMedia(id);

      // Delete the product (CASCADE will handle related records)
      const deleted = await db('products').where('id', id).del();

      if (!deleted) {
        throw new Error('Product not found');
      }

      logger.info(`Product deleted: ${id}, enquiries updated with product metadata, media files removed`);
    } catch (error: any) {
      logger.error('Error deleting product:', error);
      throw new Error('Failed to delete product');
    }
  },

  async assignShowrooms(productId: string, showroomIds: string[]): Promise<void> {
    try {
      // Remove existing assignments
      await db('product_showrooms').where('product_id', productId).del();

      // Add new assignments
      if (showroomIds.length > 0) {
        const assignments = showroomIds.map((showroomId) => ({
          product_id: productId,
          showroom_id: showroomId,
          created_at: new Date(),
          updated_at: new Date(),
        }));

        await db('product_showrooms').insert(assignments);
      }

      logger.info(`Showrooms assigned to product: ${productId}`);
    } catch (error: any) {
      logger.error('Error assigning showrooms:', error);
      throw new Error('Failed to assign showrooms');
    }
  },
};

