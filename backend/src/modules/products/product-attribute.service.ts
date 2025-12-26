import { db } from '../../common/database';
import { ProductAttribute } from '../../common/types';
import { logger } from '../../common/logger';

export const productAttributeService = {
  /**
   * Save product attributes (bulk upsert)
   */
  async saveProductAttributes(
    productId: string,
    attributes: Array<{ attribute_id: string; value: string }>
  ): Promise<void> {
    try {
      // Delete existing attributes for this product
      await db('product_attributes').where('product_id', productId).del();

      // Insert new attributes
      if (attributes.length > 0) {
        const records = attributes.map((attr) => ({
          product_id: productId,
          attribute_id: attr.attribute_id,
          value: attr.value,
          created_at: new Date(),
          updated_at: new Date(),
        }));

        await db('product_attributes').insert(records);
      }

      logger.info(`Product attributes saved for product: ${productId}`);
    } catch (error: any) {
      logger.error('Error saving product attributes:', error);
      throw new Error('Failed to save product attributes');
    }
  },

  /**
   * Get all attributes for a product (with attribute definitions)
   */
  async getProductAttributes(productId: string): Promise<ProductAttribute[]> {
    try {
      const attributes = await db('product_attributes as pa')
        .select(
          'pa.id',
          'pa.product_id',
          'pa.attribute_id',
          'pa.value',
          'pa.created_at',
          'pa.updated_at',
          'ca.name as attribute_name',
          'ca.slug as attribute_slug',
          'ca.data_type',
          'ca.unit',
          'ca.show_in_listing',
          'ca.display_order'
        )
        .leftJoin('category_attributes as ca', 'pa.attribute_id', 'ca.id')
        .where('pa.product_id', productId)
        .orderBy('ca.display_order', 'asc')
        .orderBy('ca.name', 'asc');

      return attributes.map((attr) => ({
        id: attr.id,
        product_id: attr.product_id,
        attribute_id: attr.attribute_id,
        value: attr.value,
        created_at: attr.created_at,
        updated_at: attr.updated_at,
        attribute: {
          id: attr.attribute_id,
          name: attr.attribute_name,
          slug: attr.attribute_slug,
          data_type: attr.data_type,
          unit: attr.unit,
          show_in_listing: attr.show_in_listing,
          display_order: attr.display_order,
        } as any,
      }));
    } catch (error: any) {
      logger.error('Error fetching product attributes:', error);
      throw new Error('Failed to fetch product attributes');
    }
  },

  /**
   * Get listing attributes for a product (max 4 from category hierarchy)
   * Ordered by: category level (root first) → display_order
   */
  async getListingAttributesForProduct(productId: string): Promise<ProductAttribute[]> {
    try {
      // Get product's category
      const product = await db('products')
        .select('category_id')
        .where('id', productId)
        .first();

      if (!product) {
        return [];
      }

      // Get category hierarchy (root to current category)
      const getCategoryHierarchy = async (categoryId: string): Promise<string[]> => {
        const hierarchy: string[] = [];
        let currentId: string | null = categoryId;

        while (currentId) {
          const category: { id: string; parent_category_id: string | null } | undefined = await db('categories')
            .select('id', 'parent_category_id')
            .where('id', currentId)
            .first();

          if (!category) break;

          hierarchy.unshift(category.id); // Add to beginning (root first)
          currentId = category.parent_category_id;
        }

        return hierarchy;
      };

      const categoryHierarchy = await getCategoryHierarchy(product.category_id);

      // Get attributes from hierarchy with show_in_listing=true
      const attributes = await db('product_attributes as pa')
        .select(
          'pa.id',
          'pa.product_id',
          'pa.attribute_id',
          'pa.value',
          'ca.name as attribute_name',
          'ca.slug as attribute_slug',
          'ca.data_type',
          'ca.unit',
          'ca.icon',
          'ca.category_id',
          'ca.display_order'
        )
        .leftJoin('category_attributes as ca', 'pa.attribute_id', 'ca.id')
        .where('pa.product_id', productId)
        .where('ca.show_in_listing', true)
        .where('ca.active', true)
        .whereIn('ca.category_id', categoryHierarchy);

      // Sort by hierarchy level (root first), then display_order
      const sortedAttributes = attributes.sort((a, b) => {
        const aLevel = categoryHierarchy.indexOf(a.category_id);
        const bLevel = categoryHierarchy.indexOf(b.category_id);
        
        if (aLevel !== bLevel) {
          return aLevel - bLevel; // Earlier in hierarchy comes first
        }
        
        return a.display_order - b.display_order;
      });

      // Return max 4 attributes
      return sortedAttributes.slice(0, 4).map((attr) => ({
        id: attr.id,
        product_id: attr.product_id,
        attribute_id: attr.attribute_id,
        value: attr.value,
        created_at: attr.created_at,
        updated_at: attr.updated_at,
        attribute: {
          id: attr.attribute_id,
          name: attr.attribute_name,
          slug: attr.attribute_slug,
          data_type: attr.data_type,
          unit: attr.unit,
          icon: attr.icon,
        } as any,
      }));
    } catch (error: any) {
      logger.error('Error fetching listing attributes for product:', error);
      logger.error('Error stack:', error.stack);
      throw error;
    }
  },

  /**
   * Delete all attributes for a product
   */
  async deleteProductAttributes(productId: string): Promise<void> {
    try {
      await db('product_attributes').where('product_id', productId).del();
      logger.info(`Product attributes deleted for product: ${productId}`);
    } catch (error: any) {
      logger.error('Error deleting product attributes:', error);
      throw new Error('Failed to delete product attributes');
    }
  },
};

