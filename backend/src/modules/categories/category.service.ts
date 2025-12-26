import { db } from '../../common/database';
import { AppError } from '../../common/middleware/error-handler';
import { generateSlug } from '../../common/utils';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parent_category_id?: string;
  default_flags: string[];
  active: boolean;
  emi_not_available?: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateCategoryDto {
  name: string;
  description?: string;
  parent_category_id?: string;
  default_flags?: string[];
  active?: boolean;
  emi_not_available?: boolean;
}

export interface UpdateCategoryDto {
  name?: string;
  description?: string;
  parent_category_id?: string;
  default_flags?: string[];
  active?: boolean;
  emi_not_available?: boolean;
}

export class CategoryService {
  async findAll(includeInactive = false): Promise<Category[]> {
    // Get all categories with product counts
    const query = db<Category>('categories')
      .select(
        'categories.*',
        db.raw('COUNT(products.id)::int as product_count')
      )
      .leftJoin('products', function() {
        this.on('products.category_id', '=', 'categories.id')
            .andOn('products.active', '=', db.raw('true'));
      })
      .groupBy('categories.id')
      .orderBy('categories.name', 'asc');

    if (!includeInactive) {
      query.where('categories.active', true);
    }

    return await query;
  }

  async findById(id: string): Promise<Category> {
    const category = await db<Category>('categories').where({ id }).first();

    if (!category) {
      throw new AppError(404, 'Category not found');
    }

    return category;
  }

  async findBySlug(slug: string): Promise<Category> {
    const category = await db<Category>('categories').where({ slug }).first();

    if (!category) {
      throw new AppError(404, 'Category not found');
    }

    return category;
  }

  async create(data: CreateCategoryDto): Promise<Category> {
    const slug = generateSlug(data.name);

    // Check if slug already exists
    const existing = await db<Category>('categories').where({ slug }).first();
    if (existing) {
      throw new AppError(409, 'Category with this name already exists');
    }

    // Validate parent category if provided
    if (data.parent_category_id) {
      const parent = await db<Category>('categories')
        .where({ id: data.parent_category_id })
        .first();
      if (!parent) {
        throw new AppError(404, 'Parent category not found');
      }
    }

    const [category] = await db<Category>('categories')
      .insert({
        name: data.name,
        slug,
        description: data.description,
        parent_category_id: data.parent_category_id,
        default_flags: data.default_flags || [],
        active: data.active !== undefined ? data.active : true,
        emi_not_available: data.emi_not_available || false,
      })
      .returning('*');

    return category;
  }

  async update(id: string, data: UpdateCategoryDto): Promise<Category> {
    const category = await this.findById(id);

    const updateData: any = { updated_at: db.fn.now() };

    if (data.name) {
      updateData.name = data.name;
      updateData.slug = generateSlug(data.name);

      // Check if new slug conflicts with another category
      const existing = await db<Category>('categories')
        .where({ slug: updateData.slug })
        .whereNot({ id })
        .first();
      if (existing) {
        throw new AppError(409, 'Category with this name already exists');
      }
    }

    if (data.description !== undefined) updateData.description = data.description;
    if (data.parent_category_id !== undefined) {
      // Validate parent category
      if (data.parent_category_id) {
        if (data.parent_category_id === id) {
          throw new AppError(400, 'Category cannot be its own parent');
        }
        const parent = await db<Category>('categories')
          .where({ id: data.parent_category_id })
          .first();
        if (!parent) {
          throw new AppError(404, 'Parent category not found');
        }
      }
      updateData.parent_category_id = data.parent_category_id;
    }
    if (data.default_flags !== undefined) updateData.default_flags = data.default_flags;
    if (data.active !== undefined) updateData.active = data.active;
    if (data.emi_not_available !== undefined) updateData.emi_not_available = data.emi_not_available;

    const [updated] = await db<Category>('categories')
      .where({ id })
      .update(updateData)
      .returning('*');

    return updated;
  }

  async delete(id: string): Promise<void> {
    const category = await this.findById(id);

    // Check if category has children
    const children = await db<Category>('categories')
      .where({ parent_category_id: id })
      .count('* as count')
      .first();

    if (children && parseInt(String((children as any).count)) > 0) {
      throw new AppError(400, 'Cannot delete category with subcategories');
    }

    // Check if category has products
    const products = await db('products')
      .where({ category_id: id })
      .count('* as count')
      .first();

    if (products && parseInt(products.count as string) > 0) {
      throw new AppError(400, 'Cannot delete category with products');
    }

    await db('categories').where({ id }).delete();
  }

  async getWithChildren(id: string): Promise<Category & { children: Category[] }> {
    const category = await this.findById(id);
    const children = await db<Category>('categories')
      .where({ parent_category_id: id, active: true })
      .orderBy('name', 'asc');

    return { ...category, children };
  }

  async getHierarchy(categoryId: string): Promise<Array<{ id: string; name: string; parent_category_id?: string; emi_not_available?: boolean }>> {
    try {
      const hierarchy: any[] = [];
      let currentId: string | null = categoryId;

      while (currentId) {
        const category: any = await db('categories')
          .select('id', 'name', 'parent_category_id', 'emi_not_available')
          .where('id', currentId)
          .first();

        if (!category) break;

        hierarchy.push(category);
        currentId = category.parent_category_id || null;
      }

      // Reverse so root is first
      return hierarchy.reverse();
    } catch (error: any) {
      throw new AppError(500, `Failed to fetch category hierarchy: ${error.message}`);
    }
  }
}

