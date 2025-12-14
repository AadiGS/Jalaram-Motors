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
   * Get listing attributes for a product (max 2 from root category)
   */
  async getListingAttributesForProduct(productId: string): Promise<ProductAttribute[]> {
    try {
      const attributes = await db('product_attributes as pa')
        .select(
          'pa.id',
          'pa.product_id',
          'pa.attribute_id',
          'pa.value',
          'ca.name as attribute_name',
          'ca.slug as attribute_slug',
          'ca.data_type',
          'ca.unit'
        )
        .leftJoin('category_attributes as ca', 'pa.attribute_id', 'ca.id')
        .where('pa.product_id', productId)
        .where('ca.show_in_listing', true)
        .where('ca.active', true)
        .orderBy('ca.display_order', 'asc')
        .limit(2);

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
        } as any,
      }));
    } catch (error: any) {
      logger.error('Error fetching listing attributes for product:', error);
      throw new Error('Failed to fetch listing attributes');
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

