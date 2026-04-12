'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, FolderTree, Settings } from 'lucide-react';
import api from '@/lib/api';
import Link from 'next/link';

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parent_category_id: string | null;
  active: boolean;
  created_at: string;
  product_count?: number;
}

type CategoryWithChildren = Category & {
  children: CategoryWithChildren[];
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    parent_category_id: '',
    active: true,
    emi_not_available: false,
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    } finally {
      setLoading(false);
    }
  };

  // Build tree structure for nested display
  const buildCategoryTree = (): CategoryWithChildren[] => {
    const categoryMap = new Map<string, CategoryWithChildren>();
    const rootCategories: CategoryWithChildren[] = [];

    // First pass: create map with children array
    categories.forEach((cat) => {
      categoryMap.set(cat.id, { ...cat, children: [] });
    });

    // Second pass: build tree structure
    categories.forEach((cat) => {
      const categoryWithChildren = categoryMap.get(cat.id)!;
      if (cat.parent_category_id) {
        const parent = categoryMap.get(cat.parent_category_id);
        if (parent) {
          parent.children.push(categoryWithChildren);
        } else {
          // Parent not found, treat as root
          rootCategories.push(categoryWithChildren);
        }
      } else {
        rootCategories.push(categoryWithChildren);
      }
    });

    return rootCategories;
  };

  // Flatten tree for display with indentation levels
  const flattenTree = (
    tree: CategoryWithChildren[],
    level = 0
  ): (Category & { level: number })[] => {
    const result: (Category & { level: number })[] = [];
    tree.forEach((cat) => {
      result.push({ ...cat, level });
      if (cat.children.length > 0) {
        result.push(...flattenTree(cat.children, level + 1));
      }
    });
    return result;
  };

  const displayCategories = flattenTree(buildCategoryTree());

  const handleEdit = (category: Category) => {
    setEditingId(category.id);
    setFormData({
      name: category.name,
      description: category.description || '',
      parent_category_id: category.parent_category_id || '',
      active: category.active,
      emi_not_available: (category as any).emi_not_available || false,
    });
    setShowForm(true);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (editingId) {
        // Update existing category
        await api.put(`/categories/${editingId}`, {
          ...formData,
          parent_category_id: formData.parent_category_id || null,
        });
      } else {
        // Create new category
        await api.post('/categories', {
          ...formData,
          parent_category_id: formData.parent_category_id || null,
        });
      }
      setShowForm(false);
      setFormData({ name: '', description: '', parent_category_id: '', active: true, emi_not_available: false });
      setEditingId(null);
      setError(null);
      fetchCategories();
    } catch (error: any) {
      // Backend returns error in 'error' field, not 'message'
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message || `Failed to ${editingId ? 'update' : 'create'} category`;
      setError(errorMessage);
    }
  };

  const handleToggleActive = async (category: Category) => {
    try {
      await api.put(`/categories/${category.id}`, {
        name: category.name,
        description: category.description,
        parent_category_id: category.parent_category_id,
        active: !category.active,
      });
      fetchCategories();
    } catch (error: any) {
      alert(error.response?.data?.error || error.response?.data?.message || 'Failed to update category');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category?')) return;
    
    try {
      await api.delete(`/categories/${id}`);
      fetchCategories();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to delete category');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Categories</h1>
          <p className="mt-1 sm:mt-2 text-sm sm:text-base text-gray-600">
            Manage product categories and subcategories
          </p>
        </div>
        <button
          onClick={() => {
            setShowForm(true);
            setError(null);
          }}
          className="inline-flex items-center self-start sm:self-auto px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Category
        </button>
      </div>

      {showForm && (
        <div className="mb-6 bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            {editingId ? 'Edit Category' : 'New Category'}
          </h2>
          
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                rows={3}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Parent Category
              </label>
              <select
                value={formData.parent_category_id}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    parent_category_id: e.target.value,
                  })
                }
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">None (Top Level)</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) =>
                    setFormData({ ...formData, active: e.target.checked })
                  }
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="text-sm font-medium text-gray-700">
                  Active
                </span>
              </label>
              <p className="mt-1 text-xs text-gray-500">
                Inactive categories and their subcategories will be hidden from customers
              </p>
            </div>

            <div>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.emi_not_available}
                  onChange={(e) =>
                    setFormData({ ...formData, emi_not_available: e.target.checked })
                  }
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="text-sm font-medium text-gray-700">
                  EMI Not Available
                </span>
              </label>
              <p className="mt-1 text-xs text-gray-500">
                Products in this category will not show EMI calculator option
              </p>
            </div>

            <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setError(null);
                      setEditingId(null);
                      setFormData({ name: '', description: '', parent_category_id: '', active: true, emi_not_available: false });
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                <button
                type="submit"
                className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                {editingId ? 'Update Category' : 'Create Category'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white shadow rounded-lg overflow-hidden">
        {categories.length === 0 ? (
          <div className="text-center py-12">
            <FolderTree className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              No categories
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started by creating a new category.
            </p>
            <div className="mt-6">
        <button
          onClick={() => {
            setEditingId(null);
            setFormData({ name: '', description: '', parent_category_id: '', active: true, emi_not_available: false });
            setShowForm(true);
            setError(null);
          }}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Category
        </button>
            </div>
          </div>
        ) : (
          <>
            {/* Mobile card list (hidden sm+) */}
            <div className="block sm:hidden divide-y divide-gray-200">
              {displayCategories.map((category) => (
                <div key={category.id} className={`p-4 ${category.level > 0 ? 'bg-gray-50' : ''}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p
                        className="text-sm font-medium text-gray-900"
                        style={{ paddingLeft: `${category.level * 1.25}rem` }}
                      >
                        {category.level > 0 && <span className="text-gray-400 mr-1">└ </span>}
                        {category.name}
                      </p>
                      <p className="text-xs font-mono text-gray-500 mt-0.5">{category.slug}</p>
                      {category.description && (
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{category.description}</p>
                      )}
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        {category.product_count !== undefined && (
                          <span className="text-xs text-gray-500">{category.product_count} products</span>
                        )}
                        <button
                          onClick={() => handleToggleActive(category)}
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full cursor-pointer transition-colors ${
                            category.active
                              ? 'bg-green-100 text-green-800 hover:bg-green-200'
                              : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                          }`}
                        >
                          {category.active ? 'Active' : 'Inactive'}
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <Link
                        href={`/dashboard/categories/${category.id}/attributes`}
                        className="text-purple-600 hover:text-purple-900"
                        title="Manage attributes"
                      >
                        <Settings className="h-4 w-4" />
                      </Link>
                      <button onClick={() => handleEdit(category)} className="text-blue-600 hover:text-blue-900">
                        <Edit className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleDelete(category.id)} className="text-red-600 hover:text-red-900">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop table (hidden on mobile) */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <span title="URL-friendly version of the name (e.g., 'suv-cars')">
                      Slug
                    </span>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <span title="Number of active products in this category">
                      Products
                    </span>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {displayCategories.map((category) => (
                  <tr key={category.id} className={category.level > 0 ? 'bg-gray-50' : ''}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div
                        className="text-sm font-medium text-gray-900 flex items-center"
                        style={{ paddingLeft: `${category.level * 2}rem` }}
                      >
                        {category.level > 0 && (
                          <span className="text-gray-400 mr-2">
                            {'└─ '}
                          </span>
                        )}
                        {category.name}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500 font-mono">
                        {category.slug}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-500">
                        {category.description || '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 font-medium">
                        {category.product_count !== undefined ? category.product_count : '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleToggleActive(category)}
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full cursor-pointer transition-colors ${
                          category.active
                            ? 'bg-green-100 text-green-800 hover:bg-green-200'
                            : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                        }`}
                        title={`Click to ${category.active ? 'deactivate' : 'activate'}`}
                      >
                        {category.active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Link
                        href={`/dashboard/categories/${category.id}/attributes`}
                        className="text-purple-600 hover:text-purple-900 mr-4 inline-block"
                        title="Manage attributes"
                      >
                        <Settings className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => handleEdit(category)}
                        className="text-blue-600 hover:text-blue-900 mr-4"
                        title="Edit category"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(category.id)}
                        className="text-red-600 hover:text-red-900"
                        title="Delete category"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

