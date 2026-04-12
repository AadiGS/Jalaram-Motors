'use client';

import { useState, useEffect } from 'react';
import { Upload, Trash2, GripVertical, Eye, EyeOff } from 'lucide-react';
import api, { getBackendUrl } from '@/lib/api';

interface Testimonial {
  id: string;
  customer_name: string;
  testimonial_text: string;
  customer_image_url?: string;
  display_order: number;
  active: boolean;
}

export default function TestimonialManager() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    customer_name: '',
    testimonial_text: '',
    customer_image_url: '',
    active: true,
  });
  const [draggedId, setDraggedId] = useState<string | null>(null);

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      const response = await api.get('/testimonials');
      setTestimonials(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch testimonials:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingId) {
        // Update existing testimonial
        await api.put(`/testimonials/${editingId}`, formData);
      } else {
        // Create new testimonial
        await api.post('/testimonials', {
          ...formData,
          display_order: testimonials.length,
        });
      }
      
      // Reset form and refresh
      setFormData({
        customer_name: '',
        testimonial_text: '',
        customer_image_url: '',
        active: true,
      });
      setEditingId(null);
      setShowForm(false);
      fetchTestimonials();
      alert(editingId ? 'Testimonial updated successfully!' : 'Testimonial added successfully!');
    } catch (error: any) {
      console.error('Failed to save testimonial:', error);
      alert(error.response?.data?.message || 'Failed to save testimonial');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this testimonial?')) return;

    try {
      await api.delete(`/testimonials/${id}`);
      fetchTestimonials();
      alert('Testimonial deleted successfully!');
    } catch (error: any) {
      console.error('Failed to delete testimonial:', error);
      alert(error.response?.data?.message || 'Failed to delete testimonial');
    }
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      await api.put(`/testimonials/${id}`, {
        active: !currentStatus,
      });
      fetchTestimonials();
    } catch (error: any) {
      console.error('Failed to toggle testimonial status:', error);
      alert(error.response?.data?.message || 'Failed to update testimonial');
    }
  };

  const handleEdit = (testimonial: Testimonial) => {
    setFormData({
      customer_name: testimonial.customer_name,
      testimonial_text: testimonial.testimonial_text,
      customer_image_url: testimonial.customer_image_url || '',
      active: testimonial.active,
    });
    setEditingId(testimonial.id);
    setShowForm(true);
  };

  const handleFileUpload = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/settings/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      const fileUrl = response.data.data.url;
      setFormData(prev => ({
        ...prev,
        customer_image_url: fileUrl,
      }));
      
      alert('Image uploaded successfully!');
    } catch (error: any) {
      console.error('Failed to upload image:', error);
      alert(error.response?.data?.message || 'Failed to upload image');
    }
  };

  const handleDragStart = (id: string) => {
    setDraggedId(id);
  };

  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    
    if (!draggedId || draggedId === targetId) return;

    const draggedIndex = testimonials.findIndex(t => t.id === draggedId);
    const targetIndex = testimonials.findIndex(t => t.id === targetId);

    if (draggedIndex === -1 || targetIndex === -1) return;

    const newTestimonials = [...testimonials];
    const [draggedItem] = newTestimonials.splice(draggedIndex, 1);
    newTestimonials.splice(targetIndex, 0, draggedItem);

    setTestimonials(newTestimonials);
  };

  const handleDragEnd = async () => {
    if (!draggedId) return;

    try {
      const orderedIds = testimonials.map(t => t.id);
      await api.post('/testimonials/reorder', { orderedIds });
      setDraggedId(null);
    } catch (error: any) {
      console.error('Failed to reorder testimonials:', error);
      alert(error.response?.data?.message || 'Failed to save new order');
      fetchTestimonials(); // Revert to server order
    }
  };

  if (loading) {
    return <div className="text-gray-500">Loading testimonials...</div>;
  }

  return (
    <div className="space-y-4">
      {/* Add/Edit Form */}
      {showForm ? (
        <form onSubmit={handleSubmit} className="bg-gray-50 border border-gray-300 rounded-lg p-4 space-y-4">
          <h4 className="font-medium text-gray-900">
            {editingId ? 'Edit Testimonial' : 'Add New Testimonial'}
          </h4>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Customer Name *
            </label>
            <input
              type="text"
              required
              value={formData.customer_name}
              onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
              className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Testimonial Text *
            </label>
            <textarea
              required
              rows={4}
              value={formData.testimonial_text}
              onChange={(e) => setFormData({ ...formData, testimonial_text: e.target.value })}
              className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="This product exceeded my expectations..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Customer Image (Optional)
            </label>
            <div className="flex items-center space-x-4">
              {formData.customer_image_url && (
                <img
                  src={`${getBackendUrl()}${formData.customer_image_url}`}
                  alt="Customer"
                  className="h-16 w-16 object-cover rounded-full border border-gray-300"
                />
              )}
              <label className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                <Upload className="mr-2 h-4 w-4" />
                {formData.customer_image_url ? 'Change Image' : 'Upload Image'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(file);
                  }}
                />
              </label>
            </div>
          </div>

          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.active}
                onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm font-medium text-gray-700">
                Active (visible on customer site)
              </span>
            </label>
          </div>

          <div className="flex space-x-2">
            <button
              type="submit"
              className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              {editingId ? 'Update' : 'Add'} Testimonial
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
                setFormData({
                  customer_name: '',
                  testimonial_text: '',
                  customer_image_url: '',
                  active: true,
                });
              }}
              className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="w-full border-2 border-dashed border-gray-300 rounded-lg py-4 text-gray-600 hover:border-blue-500 hover:text-blue-600 transition-colors"
        >
          + Add New Testimonial
        </button>
      )}

      {/* Testimonials List */}
      {testimonials.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No testimonials yet. Add your first one above!
        </div>
      ) : (
        <div className="space-y-2">
          {testimonials.map((testimonial) => (
            <div
              key={testimonial.id}
              draggable
              onDragStart={() => handleDragStart(testimonial.id)}
              onDragOver={(e) => handleDragOver(e, testimonial.id)}
              onDragEnd={handleDragEnd}
              className={`flex items-start space-x-3 p-4 border rounded-lg bg-white cursor-move hover:shadow-md transition-shadow ${
                !testimonial.active ? 'opacity-50' : ''
              }`}
            >
              <GripVertical className="h-5 w-5 text-gray-400 flex-shrink-0 mt-1" />
              
              {testimonial.customer_image_url && (
                <img
                  src={`${getBackendUrl()}${testimonial.customer_image_url}`}
                  alt={testimonial.customer_name}
                  className="h-12 w-12 object-cover rounded-full flex-shrink-0"
                />
              )}
              
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-gray-900">{testimonial.customer_name}</h4>
                <p className="text-sm text-gray-600 mt-1 line-clamp-2">{testimonial.testimonial_text}</p>
              </div>

              <div className="flex items-center space-x-2 flex-shrink-0">
                <button
                  onClick={() => handleToggleActive(testimonial.id, testimonial.active)}
                  className="p-2 text-gray-400 hover:text-gray-600"
                  title={testimonial.active ? 'Deactivate' : 'Activate'}
                >
                  {testimonial.active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
                <button
                  onClick={() => handleEdit(testimonial)}
                  className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(testimonial.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

