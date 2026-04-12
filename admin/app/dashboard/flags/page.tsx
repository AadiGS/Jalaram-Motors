'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Flag as FlagIcon, Save, X } from 'lucide-react';
import api from '@/lib/api';

interface Flag {
  id: string;
  name: string;
  slug: string;
  color: string;
  icon: string | null;
  display_order: number;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export default function FlagsPage() {
  const [flags, setFlags] = useState<Flag[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    color: '#3B82F6',
    icon: '',
    display_order: 0,
  });

  useEffect(() => {
    fetchFlags();
  }, []);

  const fetchFlags = async () => {
    try {
      const response = await api.get('/flags');
      setFlags(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch flags:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        display_order: parseInt(formData.display_order.toString(), 10),
      };

      if (editingId) {
        await api.put(`/flags/${editingId}`, data);
      } else {
        await api.post('/flags', data);
      }

      setShowForm(false);
      setEditingId(null);
      setFormData({
        name: '',
        slug: '',
        color: '#3B82F6',
        icon: '',
        display_order: 0,
      });
      fetchFlags();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to save flag');
    }
  };

  const handleEdit = (flag: Flag) => {
    setEditingId(flag.id);
    setFormData({
      name: flag.name,
      slug: flag.slug,
      color: flag.color,
      icon: flag.icon || '',
      display_order: flag.display_order,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this flag?')) return;

    try {
      await api.delete(`/flags/${id}`);
      fetchFlags();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to delete flag');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      name: '',
      slug: '',
      color: '#3B82F6',
      icon: '',
      display_order: 0,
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Flags</h1>
          <p className="mt-1 sm:mt-2 text-sm sm:text-base text-gray-600">
            Manage product flags and badges (NEW, FEATURED, SOLD, etc.)
          </p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center self-start sm:self-auto px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Flag
          </button>
        )}
      </div>

      {/* Form */}
      {showForm && (
        <div className="mb-6 bg-white shadow rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-medium text-gray-900">
              {editingId ? 'Edit Flag' : 'New Flag'}
            </h2>
            <button
              onClick={handleCancel}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      name: e.target.value,
                    })
                  }
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., New Arrival"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Slug * (lowercase, hyphens)
                </label>
                <input
                  type="text"
                  required
                  disabled={!!editingId}
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })
                  }
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                  placeholder="e.g., new-arrival"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Color *
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    required
                    value={formData.color}
                    onChange={(e) =>
                      setFormData({ ...formData, color: e.target.value })
                    }
                    className="mt-1 h-10 w-20 border border-gray-300 rounded-md shadow-sm"
                  />
                  <input
                    type="text"
                    required
                    value={formData.color}
                    onChange={(e) =>
                      setFormData({ ...formData, color: e.target.value })
                    }
                    className="mt-1 flex-1 border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="#3B82F6"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Icon (emoji or text)
                </label>
                <input
                  type="text"
                  value={formData.icon}
                  onChange={(e) =>
                    setFormData({ ...formData, icon: e.target.value })
                  }
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="🔥 or ⭐"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Display Order
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.display_order}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      display_order: parseInt(e.target.value, 10) || 0,
                    })
                  }
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Lower numbers appear first
                </p>
              </div>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                <Save className="mr-2 h-4 w-4" />
                {editingId ? 'Update Flag' : 'Create Flag'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Flags Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {flags.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-white rounded-lg shadow">
            <FlagIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No flags</h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started by creating a new flag.
            </p>
          </div>
        ) : (
          flags.map((flag) => (
            <div
              key={flag.id}
              className="bg-white shadow rounded-lg p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className="px-3 py-1 text-sm font-semibold rounded"
                      style={{ backgroundColor: flag.color, color: '#fff' }}
                    >
                      {flag.icon && <span className="mr-1">{flag.icon}</span>}
                      {flag.name}
                    </span>
                    {!flag.active && (
                      <span className="px-2 py-1 text-xs font-semibold rounded bg-gray-100 text-gray-600">
                        Inactive
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-mono text-gray-500 mb-2">
                    {flag.slug}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span>Order: {flag.display_order}</span>
                    <span>Color: {flag.color}</span>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex justify-end space-x-2">
                <button
                  onClick={() => handleEdit(flag)}
                  className="text-blue-600 hover:text-blue-900"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(flag.id)}
                  className="text-red-600 hover:text-red-900"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Default Flags Info */}
      {flags.length > 0 && (
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-sm font-medium text-blue-900 mb-2">
            💡 Default Flags
          </h3>
          <p className="text-sm text-blue-700">
            The system comes with 7 default flags: NEW, FEATURED, COMING_SOON,
            SOLD, ON_HOLD, ARCHIVED, and SPECIAL_OFFER. You can edit their
            properties or create custom flags for your needs.
          </p>
        </div>
      )}
    </div>
  );
}

