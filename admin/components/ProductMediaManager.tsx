'use client';

import { useState, useEffect } from 'react';
import { Upload, X, Star, Eye, EyeOff, GripVertical } from 'lucide-react';
import api, { getBackendUrl } from '@/lib/api';
import WatermarkedImage from './WatermarkedImage';

interface Media {
  id: string;
  product_id: string;
  file_name: string;
  file_path: string;
  file_type: 'image' | 'video';
  mime_type: string;
  file_size: number;
  display_order: number;
  is_default: boolean;
  active: boolean;
  created_at: Date;
  updated_at: Date;
}

interface Props {
  productId: string;
}

export default function ProductMediaManager({ productId }: Props) {
  const [media, setMedia] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  useEffect(() => {
    fetchMedia();
  }, [productId]);

  const fetchMedia = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/products/${productId}/media`);
      setMedia(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch media:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((file) => {
        formData.append('files', file);
      });

      await api.post(`/products/${productId}/media`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      alert('Media uploaded successfully!');
      fetchMedia();
    } catch (error: any) {
      console.error('Failed to upload media:', error);
      alert(error.response?.data?.message || 'Failed to upload media');
    } finally {
      setUploading(false);
      e.target.value = ''; // Reset input
    }
  };

  const handleSetDefault = async (mediaId: string) => {
    try {
      await api.patch(`/products/${productId}/media/${mediaId}`, {
        is_default: true,
      });
      fetchMedia();
    } catch (error) {
      console.error('Failed to set default:', error);
      alert('Failed to set as default');
    }
  };

  const handleToggleActive = async (mediaId: string, currentActive: boolean) => {
    try {
      await api.patch(`/products/${productId}/media/${mediaId}`, {
        active: !currentActive,
      });
      fetchMedia();
    } catch (error) {
      console.error('Failed to toggle active:', error);
      alert('Failed to toggle visibility');
    }
  };

  const handleDelete = async (mediaId: string) => {
    if (!confirm('Are you sure you want to delete this media?')) return;

    try {
      await api.delete(`/products/${productId}/media/${mediaId}`);
      fetchMedia();
    } catch (error) {
      console.error('Failed to delete media:', error);
      alert('Failed to delete media');
    }
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newMedia = [...media];
    const draggedItem = newMedia[draggedIndex];
    newMedia.splice(draggedIndex, 1);
    newMedia.splice(index, 0, draggedItem);

    setMedia(newMedia);
    setDraggedIndex(index);
  };

  const handleDragEnd = async () => {
    if (draggedIndex === null) return;

    try {
      const mediaIds = media.map(m => m.id);
      await api.put(`/products/${productId}/media/order`, { mediaIds });
      setDraggedIndex(null);
    } catch (error) {
      console.error('Failed to update order:', error);
      alert('Failed to update media order');
      fetchMedia(); // Reload to reset order
    }
  };

  const getMediaUrl = (filePath: string) => {
    return `${getBackendUrl()}${filePath}`;
  };

  if (loading) {
    return <div className="text-center py-8 text-gray-500">Loading media...</div>;
  }

  return (
    <div className="space-y-4">
      {/* Upload Section */}
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
        <input
          type="file"
          id="media-upload"
          multiple
          accept="image/*,video/*"
          onChange={handleFileUpload}
          disabled={uploading}
          className="hidden"
        />
        <label
          htmlFor="media-upload"
          className="cursor-pointer flex flex-col items-center"
        >
          <Upload className="h-12 w-12 text-gray-400 mb-2" />
          <p className="text-sm font-medium text-gray-700">
            {uploading ? 'Uploading...' : 'Click to upload or drag and drop'}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Images and videos (max 100MB per file)
          </p>
        </label>
      </div>

      {/* Media Grid */}
      {media.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No media uploaded yet. Upload images or videos to get started.
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {media.map((item, index) => (
            <div
              key={item.id}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              className={`relative group border-2 rounded-lg overflow-hidden cursor-move ${
                item.is_default ? 'border-yellow-400' : 'border-gray-200'
              } ${!item.active ? 'opacity-50' : ''}`}
            >
              {/* Media Preview */}
              <div className="aspect-square bg-gray-100 relative">
                {item.file_type === 'image' ? (
                  <WatermarkedImage
                    src={getMediaUrl(item.file_path)}
                    alt={item.file_name}
                    fill
                    className="w-full h-full"
                    sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  />
                ) : (
                  <video
                    src={getMediaUrl(item.file_path)}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              {/* Drag Handle */}
              <div className="absolute top-2 left-2 bg-white rounded p-1 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                <GripVertical className="h-4 w-4 text-gray-600" />
              </div>

              {/* Default Badge */}
              {item.is_default && (
                <div className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 text-xs font-semibold px-2 py-1 rounded flex items-center">
                  <Star className="h-3 w-3 mr-1" />
                  Default
                </div>
              )}

              {/* Action Buttons */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="flex justify-between items-center">
                  <div className="flex space-x-1">
                    {!item.is_default && (
                      <button
                        onClick={() => handleSetDefault(item.id)}
                        className="p-1 bg-white rounded hover:bg-yellow-100"
                        title="Set as default"
                      >
                        <Star className="h-4 w-4 text-gray-700" />
                      </button>
                    )}
                    <button
                      onClick={() => handleToggleActive(item.id, item.active)}
                      className="p-1 bg-white rounded hover:bg-blue-100"
                      title={item.active ? 'Hide' : 'Show'}
                    >
                      {item.active ? (
                        <Eye className="h-4 w-4 text-gray-700" />
                      ) : (
                        <EyeOff className="h-4 w-4 text-gray-700" />
                      )}
                    </button>
                  </div>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-1 bg-white rounded hover:bg-red-100"
                    title="Delete"
                  >
                    <X className="h-4 w-4 text-red-600" />
                  </button>
                </div>
              </div>

              {/* File Info */}
              <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1 truncate opacity-0 group-hover:opacity-100 transition-opacity">
                {item.file_name}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Instructions */}
      {media.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-blue-900 mb-2">Tips:</h4>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>• Drag and drop to reorder media</li>
            <li>• Click <Star className="inline h-3 w-3" /> to set as default thumbnail</li>
            <li>• Click <Eye className="inline h-3 w-3" /> to toggle visibility on customer site</li>
            <li>• Default media appears in product listings</li>
          </ul>
        </div>
      )}
    </div>
  );
}

