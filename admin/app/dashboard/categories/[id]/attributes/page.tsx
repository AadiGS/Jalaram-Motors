'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Edit, Trash2, Save, X } from 'lucide-react';
import api from '@/lib/api';
import Link from 'next/link';

interface CategoryAttribute {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  data_type: 'text' | 'number' | 'dropdown' | 'boolean' | 'date' | 'textarea';
  options?: string[];
  is_required: boolean;
  show_in_listing: boolean;
  allow_filter: boolean;
  display_order: number;
  unit?: string;
  icon?: string;
  active: boolean;
}

interface Category {
  id: string;
  name: string;
}

export default function CategoryAttributesPage() {
  const params = useParams();
  const router = useRouter();
  const [category, setCategory] = useState<Category | null>(null);
  const [attributes, setAttributes] = useState<CategoryAttribute[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<{
    name: string;
    data_type: 'text' | 'number' | 'dropdown' | 'boolean' | 'date' | 'textarea';
    options: string;
    is_required: boolean;
    show_in_listing: boolean;
    allow_filter: boolean;
    display_order: number;
    unit: string;
    icon: string;
    active: boolean;
  }>({
    name: '',
    data_type: 'text',
    options: '',
    is_required: false,
    show_in_listing: false,
    allow_filter: false,
    display_order: 0,
    unit: '',
    icon: '',
    active: true,
  });

  useEffect(() => {
    fetchData();
  }, [params.id]);

  const fetchData = async () => {
    try {
      const [categoryRes, attributesRes] = await Promise.all([
        api.get(`/categories/${params.id}`),
        api.get(`/categories/${params.id}/attributes`),
      ]);
      setCategory(categoryRes.data.data);
      setAttributes(attributesRes.data.data || []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const payload = {
        ...formData,
        category_id: params.id,
        options: formData.data_type === 'dropdown' && formData.options
          ? formData.options.split(',').map((o) => o.trim()).filter(Boolean)
          : undefined,
        unit: formData.unit || undefined,
        icon: formData.icon || undefined,
      };

      if (editingId) {
        await api.put(`/categories/attributes/${editingId}`, payload);
      } else {
        await api.post(`/categories/${params.id}/attributes`, payload);
      }

      setShowForm(false);
      setEditingId(null);
      setFormData({
        name: '',
        data_type: 'text',
        options: '',
        is_required: false,
        show_in_listing: false,
        allow_filter: false,
        display_order: 0,
        unit: '',
        icon: '',
        active: true,
      });
      fetchData();
    } catch (error: any) {
      setError(
        error.response?.data?.error ||
          error.response?.data?.message ||
          'Failed to save attribute'
      );
    }
  };

  const handleEdit = (attr: CategoryAttribute) => {
    setEditingId(attr.id);
    setFormData({
      name: attr.name,
      data_type: attr.data_type,
      options: attr.options?.join(', ') || '',
      is_required: attr.is_required,
      show_in_listing: attr.show_in_listing,
      allow_filter: attr.allow_filter,
      display_order: attr.display_order,
      unit: attr.unit || '',
      icon: attr.icon || '',
      active: attr.active,
    });
    setShowForm(true);
    setError(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this attribute?')) return;

    try {
      await api.delete(`/categories/attributes/${id}`);
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to delete attribute');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setError(null);
    setFormData({
      name: '',
      data_type: 'text',
      options: '',
      is_required: false,
      show_in_listing: false,
      allow_filter: false,
      display_order: 0,
      unit: '',
      icon: '',
      active: true,
    });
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
      <div className="mb-6">
        <Link
          href="/dashboard/categories"
          className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Categories
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Manage Attributes
            </h1>
            <p className="mt-2 text-gray-600">
              Category: <span className="font-semibold">{category?.name}</span>
            </p>
          </div>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Attribute
            </button>
          )}
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            {editingId ? 'Edit Attribute' : 'Add New Attribute'}
          </h2>

          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Attribute Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Engine Type"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Data Type *
                </label>
                <select
                  required
                  value={formData.data_type}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      data_type: e.target.value as any,
                    })
                  }
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="text">Text</option>
                  <option value="number">Number</option>
                  <option value="dropdown">Dropdown</option>
                  <option value="boolean">Boolean (Yes/No)</option>
                  <option value="date">Date</option>
                  <option value="textarea">Textarea</option>
                </select>
              </div>

              {formData.data_type === 'dropdown' && (
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Dropdown Options * (comma-separated)
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.options}
                    onChange={(e) =>
                      setFormData({ ...formData, options: e.target.value })
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Petrol, Diesel, Electric"
                  />
                </div>
              )}

              {formData.data_type === 'number' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Unit (optional)
                  </label>
                  <input
                    type="text"
                    value={formData.unit}
                    onChange={(e) =>
                      setFormData({ ...formData, unit: e.target.value })
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., km, liters, kg"
                  />
                </div>
              )}

              {formData.show_in_listing && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Icon (optional)
                    <span className="text-xs text-gray-500 ml-1">- Lucide icon name for product cards</span>
                  </label>
                  <input
                    type="text"
                    value={formData.icon}
                    onChange={(e) =>
                      setFormData({ ...formData, icon: e.target.value })
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Calendar, Gauge, Fuel, Settings, Car"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Common icons: Calendar, Gauge, Fuel, Settings, Car, Users, Cog, Zap, Clock
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Display Order
                </label>
                <input
                  type="number"
                  value={formData.display_order}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      display_order: parseInt(e.target.value, 10),
                    })
                  }
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center space-x-6">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.is_required}
                  onChange={(e) =>
                    setFormData({ ...formData, is_required: e.target.checked })
                  }
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Required</span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.show_in_listing}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      show_in_listing: e.target.checked,
                    })
                  }
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">
                  Show in Listing (max 2)
                </span>
              </label>

              <label className="flex items-center" title="Show this attribute in the filter sidebar on the user-facing site">
                <input
                  type="checkbox"
                  checked={formData.allow_filter}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      allow_filter: e.target.checked,
                    })
                  }
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">
                  Allow Filter
                </span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) =>
                    setFormData({ ...formData, active: e.target.checked })
                  }
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Active</span>
              </label>
            </div>

            {/* Help Text */}
            <div className="bg-blue-50 border-l-4 border-blue-400 p-3 text-xs text-gray-700">
              <p className="font-medium text-blue-900 mb-1">📝 Filter Options:</p>
              <ul className="list-disc list-inside space-y-1">
                <li><strong>Allow Filter:</strong> Show this attribute with its values in the filter sidebar on the user-facing website</li>
                <li><strong>Show in Listing:</strong> Display this attribute (max 2) on product cards in the product listing</li>
              </ul>
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={handleCancel}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                <Save className="h-4 w-4 mr-2" />
                {editingId ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Attributes List */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">
            Attributes ({attributes.length})
          </h2>
        </div>

        {attributes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">
              No attributes defined for this category yet.
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="mt-4 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add First Attribute
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Options
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Flags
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
                {attributes
                  .sort((a, b) => a.display_order - b.display_order)
                  .map((attr) => (
                    <tr key={attr.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {attr.name}
                        </div>
                        {attr.unit && (
                          <div className="text-xs text-gray-500">
                            Unit: {attr.unit}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                          {attr.data_type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {attr.options && attr.options.length > 0 ? (
                          <div className="text-xs text-gray-600">
                            {attr.options.slice(0, 3).join(', ')}
                            {attr.options.length > 3 && '...'}
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col space-y-1">
                          {attr.is_required && (
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                              Required
                            </span>
                          )}
                          {attr.show_in_listing && (
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                              In Listing
                            </span>
                          )}
                          {attr.allow_filter && (
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                              Filterable
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            attr.active
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {attr.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleEdit(attr)}
                          className="text-blue-600 hover:text-blue-900 mr-4"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(attr.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

