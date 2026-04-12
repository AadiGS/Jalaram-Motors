'use client';

import { useState, useEffect } from 'react';
import { Upload, Trash2, GripVertical, ExternalLink, Eye, EyeOff } from 'lucide-react';
import api, { getBackendUrl } from '@/lib/api';

interface CarouselImage {
  id: string;
  image_url: string;
  display_order: number;
  active: boolean;
  link_url: string | null;
  alt_text: string | null;
}

export default function CarouselManager() {
  const [images, setImages] = useState<CarouselImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    try {
      const response = await api.get('/settings/carousel');
      setImages(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch carousel images:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    try {
      // Upload file
      const formData = new FormData();
      formData.append('file', file);
      
      const uploadResponse = await api.post('/settings/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      const fileUrl = uploadResponse.data.data.url;
      
      // Create carousel image entry
      const createResponse = await api.post('/settings/carousel', {
        image_url: fileUrl,
        display_order: images.length,
        active: true,
        alt_text: file.name,
      });
      
      setImages([...images, createResponse.data.data]);
      alert('Image uploaded successfully!');
    } catch (error: any) {
      console.error('Failed to upload image:', error);
      alert(error.response?.data?.message || 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleToggleActive = async (image: CarouselImage) => {
    try {
      await api.put(`/settings/carousel/${image.id}`, {
        active: !image.active,
      });
      
      setImages(images.map(img => 
        img.id === image.id ? { ...img, active: !img.active } : img
      ));
    } catch (error) {
      console.error('Failed to update image:', error);
      alert('Failed to update image status');
    }
  };

  const handleDelete = async (imageId: string) => {
    if (!confirm('Are you sure you want to delete this image?')) return;
    
    try {
      await api.delete(`/settings/carousel/${imageId}`);
      setImages(images.filter(img => img.id !== imageId));
      alert('Image deleted successfully!');
    } catch (error) {
      console.error('Failed to delete image:', error);
      alert('Failed to delete image');
    }
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    
    if (draggedIndex === null || draggedIndex === index) return;
    
    const newImages = [...images];
    const draggedImage = newImages[draggedIndex];
    
    newImages.splice(draggedIndex, 1);
    newImages.splice(index, 0, draggedImage);
    
    setImages(newImages);
    setDraggedIndex(index);
  };

  const handleDragEnd = async () => {
    if (draggedIndex === null) return;
    
    try {
      // Update display order for all images
      const imageIds = images.map(img => img.id);
      await api.post('/settings/carousel/reorder', { imageIds });
      
      // Refresh to get updated order from server
      await fetchImages();
    } catch (error) {
      console.error('Failed to reorder images:', error);
      alert('Failed to save new order');
      // Revert on error
      await fetchImages();
    } finally {
      setDraggedIndex(null);
    }
  };

  const handleUpdateLink = async (image: CarouselImage, linkUrl: string) => {
    try {
      await api.put(`/settings/carousel/${image.id}`, {
        link_url: linkUrl || null,
      });
      
      setImages(images.map(img => 
        img.id === image.id ? { ...img, link_url: linkUrl || null } : img
      ));
    } catch (error) {
      console.error('Failed to update link:', error);
      alert('Failed to update link');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-gray-500">Loading carousel images...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
        <label className="cursor-pointer block">
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileUpload(file);
            }}
            disabled={uploading}
          />
          <Upload className="mx-auto h-12 w-12 text-gray-400" />
          <p className="mt-2 text-sm text-gray-600">
            {uploading ? 'Uploading...' : 'Click to upload carousel image'}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            PNG, JPG, GIF up to 5MB
          </p>
        </label>
      </div>

      {/* Images List */}
      {images.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No carousel images yet. Upload your first image above.
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-gray-600">
            Drag and drop to reorder. First active image will be the default.
          </p>
          
          {images.map((image, index) => (
            <div
              key={image.id}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              className={`bg-white border rounded-lg p-4 flex items-center gap-4 ${
                draggedIndex === index ? 'opacity-50' : ''
              } hover:shadow-md transition-shadow cursor-move`}
            >
              {/* Drag Handle */}
              <GripVertical className="h-5 w-5 text-gray-400 flex-shrink-0" />
              
              {/* Order Badge */}
              <div className="flex-shrink-0 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600">
                {index + 1}
              </div>
              
              {/* Image Preview */}
              <img
                src={`${getBackendUrl()}${image.image_url}`}
                alt={image.alt_text || 'Carousel'}
                className="w-24 h-16 object-cover rounded border"
              />
              
              {/* Image Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-1 text-xs font-semibold rounded ${
                    image.active 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {image.active ? 'Active' : 'Inactive'}
                  </span>
                  {index === 0 && image.active && (
                    <span className="px-2 py-1 text-xs font-semibold rounded bg-blue-100 text-blue-800">
                      Default
                    </span>
                  )}
                </div>
                
                {/* Link URL */}
                <div className="flex items-center gap-2">
                  <ExternalLink className="h-4 w-4 text-gray-400 flex-shrink-0" />
                  <input
                    type="url"
                    value={image.link_url || ''}
                    onChange={(e) => handleUpdateLink(image, e.target.value)}
                    onBlur={() => {}} // Save on blur handled in onChange
                    placeholder="Optional click-through URL"
                    className="flex-1 text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
              
              {/* Actions */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => handleToggleActive(image)}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded"
                  title={image.active ? 'Deactivate' : 'Activate'}
                >
                  {image.active ? (
                    <Eye className="h-5 w-5" />
                  ) : (
                    <EyeOff className="h-5 w-5" />
                  )}
                </button>
                
                <button
                  onClick={() => handleDelete(image.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded"
                  title="Delete"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* Info */}
      {images.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-700">
            💡 <strong>Tips:</strong> Drag images to reorder them. Only active images will appear in the carousel.
            The first active image will be used as the default. Add optional click-through URLs to make images interactive.
          </p>
        </div>
      )}
    </div>
  );
}

