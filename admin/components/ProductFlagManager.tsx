'use client';

import { useState, useEffect } from 'react';
import { Plus, X, Calendar, Tag } from 'lucide-react';
import api from '@/lib/api';

interface Flag {
  id: string;
  name: string;
  color: string;
  icon?: string;
}

interface ProductFlag {
  id: string;
  product_id: string;
  flag_id: string;
  start_date: string;
  end_date: string;
  active: boolean;
  flag_name?: string;
  flag_color?: string;
  flag_icon?: string;
}

interface Props {
  productId: string;
}

export default function ProductFlagManager({ productId }: Props) {
  const [flags, setFlags] = useState<Flag[]>([]);
  const [productFlags, setProductFlags] = useState<ProductFlag[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    flag_id: '',
    start_date: '',
    end_date: '',
    active: true,
  });

  useEffect(() => {
    fetchData();
  }, [productId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [flagsRes, productFlagsRes] = await Promise.all([
        api.get('/flags'),
        api.get(`/products/${productId}/flags`),
      ]);
      setFlags(flagsRes.data.data || []);
      setProductFlags(productFlagsRes.data.data || []);
    } catch (error) {
      console.error('Failed to fetch flags:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.flag_id || !formData.start_date || !formData.end_date) {
      alert('Please fill in all fields');
      return;
    }

    // Validate dates
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to start of day
    const startDate = new Date(formData.start_date);
    const endDate = new Date(formData.end_date);

    if (startDate < today) {
      alert('Start date must be today or a future date');
      return;
    }

    if (endDate < startDate) {
      alert('End date must be on or after start date');
      return;
    }

    try {
      await api.post(`/products/${productId}/flags`, formData);
      alert('Flag assigned successfully!');
      setShowAddForm(false);
      setFormData({
        flag_id: '',
        start_date: '',
        end_date: '',
        active: true,
      });
      fetchData();
    } catch (error: any) {
      console.error('Failed to assign flag:', error);
      alert(error.response?.data?.message || 'Failed to assign flag');
    }
  };

  const handleToggleActive = async (flagId: string, currentActive: boolean) => {
    try {
      await api.patch(`/products/${productId}/flags/${flagId}`, {
        active: !currentActive,
      });
      fetchData();
    } catch (error) {
      console.error('Failed to toggle flag:', error);
      alert('Failed to toggle flag status');
    }
  };

  const handleDelete = async (flagId: string) => {
    if (!confirm('Are you sure you want to remove this flag?')) return;

    try {
      await api.delete(`/products/${productId}/flags/${flagId}`);
      fetchData();
    } catch (error) {
      console.error('Failed to delete flag:', error);
      alert('Failed to delete flag');
    }
  };

  const isActive = (startDate: string, endDate: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(startDate);
    const end = new Date(endDate);
    return today >= start && today <= end;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return <div className="text-center py-4 text-gray-500">Loading flags...</div>;
  }

  return (
    <div className="space-y-4">
      {/* Add Flag Button */}
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-medium text-gray-700">Product Flags/Tags</h3>
        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Flag
        </button>
      </div>

      {/* Add Flag Form */}
      {showAddForm && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700">
                  Select Flag *
                </label>
                <select
                  value={formData.flag_id}
                  onChange={(e) => setFormData({ ...formData, flag_id: e.target.value })}
                  required
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Choose a flag...</option>
                  {flags.map((flag) => (
                    <option key={flag.id} value={flag.id}>
                      {flag.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Start Date *
                </label>
                <input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                  required
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  style={{ colorScheme: 'light' }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  End Date *
                </label>
                <input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  min={formData.start_date || new Date().toISOString().split('T')[0]}
                  required
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  style={{ colorScheme: 'light' }}
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                Add Flag
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assigned Flags List */}
      {productFlags.length === 0 ? (
        <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg border border-gray-200">
          <Tag className="h-12 w-12 mx-auto text-gray-400 mb-2" />
          <p>No flags assigned to this product</p>
          <p className="text-sm mt-1">Click "Add Flag" to assign flags with date ranges</p>
        </div>
      ) : (
        <div className="space-y-3">
          {productFlags.map((productFlag) => {
            const activeNow = isActive(productFlag.start_date, productFlag.end_date);
            const isPast = new Date(productFlag.end_date) < new Date();
            const isFuture = new Date(productFlag.start_date) > new Date();

            return (
              <div
                key={productFlag.id}
                className={`border rounded-lg p-4 ${
                  !productFlag.active
                    ? 'bg-gray-50 border-gray-300 opacity-60'
                    : activeNow
                    ? 'bg-green-50 border-green-300'
                    : isPast
                    ? 'bg-gray-50 border-gray-300'
                    : 'bg-blue-50 border-blue-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: productFlag.flag_color || '#3B82F6',
                          color: '#FFFFFF',
                        }}
                      >
                        {productFlag.flag_name || 'Unknown Flag'}
                      </span>
                      {activeNow && productFlag.active && (
                        <span className="text-xs font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded">
                          ACTIVE NOW
                        </span>
                      )}
                      {isFuture && productFlag.active && (
                        <span className="text-xs font-semibold text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                          UPCOMING
                        </span>
                      )}
                      {isPast && (
                        <span className="text-xs font-semibold text-gray-700 bg-gray-100 px-2 py-0.5 rounded">
                          EXPIRED
                        </span>
                      )}
                      {!productFlag.active && (
                        <span className="text-xs font-semibold text-red-700 bg-red-100 px-2 py-0.5 rounded">
                          DISABLED
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex items-center text-sm text-gray-600">
                      <Calendar className="h-4 w-4 mr-1" />
                      <span>
                        {formatDate(productFlag.start_date)} → {formatDate(productFlag.end_date)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => handleToggleActive(productFlag.id, productFlag.active)}
                      className={`px-3 py-1 text-xs font-medium rounded ${
                        productFlag.active
                          ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                          : 'bg-green-100 text-green-800 hover:bg-green-200'
                      }`}
                    >
                      {productFlag.active ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      onClick={() => handleDelete(productFlag.id)}
                      className="p-1.5 text-red-600 hover:bg-red-100 rounded"
                      title="Remove flag"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-900 mb-2">About Flags:</h4>
        <ul className="text-xs text-blue-700 space-y-1">
          <li>• Flags are displayed based on start and end dates</li>
          <li>• Multiple flags can be active on the same date (overlapping allowed)</li>
          <li>• "ACTIVE NOW" flags are visible to customers today</li>
          <li>• "UPCOMING" flags will become active on their start date</li>
          <li>• "EXPIRED" flags are past their end date</li>
          <li>• You can disable a flag temporarily without deleting it</li>
        </ul>
      </div>
    </div>
  );
}

