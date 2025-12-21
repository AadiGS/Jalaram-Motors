import { db } from '../../common/database';
import { CategoryAttribute, CategoryAttributeDataType } from '../../common/types';
import { logger } from '../../common/logger';
import slugify from 'slugify';

export const categoryAttributeService = {
  /**
   * Create a new category attribute
   */
  async createAttribute(data: Partial<CategoryAttribute>): Promise<CategoryAttribute> {
    try {
      const slug = data.slug || slugify(data.name || '', { lower: true, strict: true });

      // Check if slug already exists for this category
      const existing = await db('category_attributes')
        .where({ category_id: data.category_id, slug })
        .first();

      if (existing) {
        throw new Error('Attribute with this name already exists for this category');
      }

      // Prepare data for insertion
      const insertData: any = {
        ...data,
        slug,
        created_at: new Date(),
        updated_at: new Date(),
      };

      // Convert options array to JSON string if present
      if (insertData.options && Array.isArray(insertData.options)) {
        insertData.options = JSON.stringify(insertData.options);
      }

      const [attribute] = await db('category_attributes')
        .insert(insertData)
        .returning('*');

      // Parse options back to array for response
      if (attribute.options && typeof attribute.options === 'string') {
        attribute.options = JSON.parse(attribute.options);
      }

      logger.info(`Category attribute created: ${attribute.id}`);
      return attribute;
    } catch (error: any) {
      logger.error('Error creating category attribute:', error);
      throw error;
    }
  },

  /**
   * Get all attributes for a category
   */
  async getAttributesByCategory(categoryId: string, includeInactive = false): Promise<CategoryAttribute[]> {
    try {
      let query = db<CategoryAttribute>('category_attributes')
        .where('category_id', categoryId)
        .orderBy('display_order', 'asc')
        .orderBy('name', 'asc');

      if (!includeInactive) {
        query = query.where('active', true);
      }

      const attributes = await query;

      // Parse options from JSON string to array
      return attributes.map(attr => ({
        ...attr,
        options: attr.options && typeof attr.options === 'string' 
          ? JSON.parse(attr.options) 
          : attr.options
      }));
    } catch (error: any) {
      logger.error('Error fetching category attributes:', error);
      throw new Error('Failed to fetch category attributes');
    }
  },

  /**
   * Get attributes for a category and all its parent categories (hierarchy)
   */
  async getAttributesWithHierarchy(categoryId: string, includeInactive = false): Promise<{
    categoryId: string;
    categoryName: string;
    attributes: CategoryAttribute[];
  }[]> {
    try {
      // Get the category hierarchy (current + all parents)
      const hierarchy = await this.getCategoryHierarchy(categoryId);
      
      // Get attributes for each category in the hierarchy
      const result = [];
      for (const cat of hierarchy) {
        const attributes = await this.getAttributesByCategory(cat.id, includeInactive);
        result.push({
          categoryId: cat.id,
          categoryName: cat.name,
          attributes,
        });
      }

      return result;
    } catch (error: any) {
      logger.error('Error fetching attributes with hierarchy:', error);
      throw new Error('Failed to fetch attributes with hierarchy');
    }
  },

  /**
   * Get category hierarchy (current category + all parents up to root)
   */
  async getCategoryHierarchy(categoryId: string): Promise<Array<{ id: string; name: string; parent_category_id?: string }>> {
    try {
      const hierarchy = [];
      let currentId: string | null = categoryId;

      while (currentId) {
        const category: { id: string; name: string; parent_category_id?: string } | undefined = await db('categories')
          .select('id', 'name', 'parent_category_id')
          .where('id', currentId)
          .first();

        if (!category) break;

        hierarchy.push(category);
        currentId = category.parent_category_id || null;
      }

      // Reverse so root is first
      return hierarchy.reverse();
    } catch (error: any) {
      logger.error('Error fetching category hierarchy:', error);
      throw new Error('Failed to fetch category hierarchy');
    }
  },

  /**
   * Get a single attribute by ID
   */
  async getAttributeById(id: string): Promise<CategoryAttribute | null> {
    try {
      const attribute = await db<CategoryAttribute>('category_attributes')
        .where('id', id)
        .first();

      return attribute || null;
    } catch (error: any) {
      logger.error('Error fetching category attribute by ID:', error);
      throw new Error('Failed to fetch category attribute');
    }
  },

  /**
   * Update a category attribute
   */
  async updateAttribute(id: string, data: Partial<CategoryAttribute>): Promise<CategoryAttribute> {
    try {
      // If name is being updated, regenerate slug
      if (data.name && !data.slug) {
        data.slug = slugify(data.name, { lower: true, strict: true });
      }

      // Convert options array to JSON string for storage (if it's an array)
      const updateData = { ...data };
      if (updateData.options && Array.isArray(updateData.options)) {
        updateData.options = JSON.stringify(updateData.options) as any;
      }

      const [attribute] = await db('category_attributes')
        .where('id', id)
        .update({
          ...updateData,
          updated_at: new Date(),
        })
        .returning('*');

      if (!attribute) {
        throw new Error('Attribute not found');
      }

      // Parse options back to array for response
      if (attribute.options && typeof attribute.options === 'string') {
        attribute.options = JSON.parse(attribute.options);
      }

      logger.info(`Category attribute updated: ${id}`);
      return attribute;
    } catch (error: any) {
      logger.error('Error updating category attribute:', error);
      throw error;
    }
  },

  /**
   * Delete a category attribute
   */
  async deleteAttribute(id: string): Promise<void> {
    try {
      const deleted = await db('category_attributes')
        .where('id', id)
        .del();

      if (!deleted) {
        throw new Error('Attribute not found');
      }

      logger.info(`Category attribute deleted: ${id}`);
    } catch (error: any) {
      logger.error('Error deleting category attribute:', error);
      throw new Error('Failed to delete category attribute');
    }
  },

  /**
   * Get listing attributes for a category (max 2 from root category)
   */
  async getListingAttributes(categoryId: string): Promise<CategoryAttribute[]> {
    try {
      // Get the root category in the hierarchy
      const hierarchy = await this.getCategoryHierarchy(categoryId);
      if (hierarchy.length === 0) return [];

      const rootCategoryId = hierarchy[0].id;

      // Get attributes marked for listing from root category only
      const attributes = await db<CategoryAttribute>('category_attributes')
        .where('category_id', rootCategoryId)
        .where('active', true)
        .where('show_in_listing', true)
        .orderBy('display_order', 'asc')
        .limit(2);

      return attributes;
    } catch (error: any) {
      logger.error('Error fetching listing attributes:', error);
      throw new Error('Failed to fetch listing attributes');
    }
  },

  /**
   * Get all filterable attributes (where allow_filter = true) across all active categories
   * Optionally filter by category (includes parent category attributes)
   * Returns actual values used in products
   */
  async getFilterableAttributes(categoryId?: string): Promise<any[]> {
    try {
      let query = db<CategoryAttribute>('category_attributes')
        .where('category_attributes.active', true)
        .where('category_attributes.allow_filter', true);

      // If category is specified, get attributes from this category and all its parents
      if (categoryId) {
        const hierarchy = await this.getCategoryHierarchy(categoryId);
        const categoryIds = hierarchy.map(cat => cat.id);
        query = query.whereIn('category_attributes.category_id', categoryIds);
      } else {
        // Only get attributes from active categories
        query = query
          .leftJoin('categories', 'category_attributes.category_id', 'categories.id')
          .where('categories.active', true);
      }

      const attributes = await query
        .select('category_attributes.*')
        .orderBy('category_attributes.name', 'asc');

      // For each attribute, get actual values from products
      const attributesWithValues = await Promise.all(
        attributes.map(async (attr) => {
          // Get unique values from product_attributes table
          const valuesQuery = db('product_attributes')
            .distinct('product_attributes.value')
            .where('product_attributes.attribute_id', attr.id)
            .join('products', 'product_attributes.product_id', 'products.id')
            .where('products.active', true)
            .where('products.visibility', 'public')
            .orderBy('product_attributes.value', 'asc');

          // If category filter is applied, only get values from products in that category
          if (categoryId) {
            valuesQuery.where('products.category_id', categoryId);
          }

          const values = await valuesQuery;
          const uniqueValues = values
            .map(v => v.value)
            .filter(v => v && v.trim() !== '');

          // Parse predefined options if available
          let predefinedOptions = attr.options;
          if (predefinedOptions && typeof predefinedOptions === 'string') {
            try {
              predefinedOptions = JSON.parse(predefinedOptions);
            } catch (e) {
              predefinedOptions = [];
            }
          }

          // Combine predefined options with actual values (actual values take precedence)
          const allValues = uniqueValues.length > 0 
            ? uniqueValues 
            : (Array.isArray(predefinedOptions) ? predefinedOptions : []);

          return {
            ...attr,
            options: predefinedOptions,
            available_values: allValues, // Actual values used in products
          };
        })
      );

      // Remove duplicates by slug and filter out attributes with no values
      const attributeMap = new Map<string, any>();
      
      attributesWithValues.forEach(attr => {
        if (attr.available_values && attr.available_values.length > 0) {
          if (!attributeMap.has(attr.slug)) {
            attributeMap.set(attr.slug, attr);
          } else {
            // If duplicate, merge the available values
            const existing = attributeMap.get(attr.slug);
            const mergedValues = Array.from(new Set([
              ...existing.available_values,
              ...attr.available_values
            ])).sort();
            existing.available_values = mergedValues;
          }
        }
      });

      return Array.from(attributeMap.values());
    } catch (error: any) {
      logger.error('Error fetching filterable attributes:', error);
      throw new Error('Failed to fetch filterable attributes');
    }
  },
};

