'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Package,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Send,
  Heart,
} from 'lucide-react';
import api from '@/lib/api';
import axios from 'axios';
import { isProductLiked, toggleProductLike } from '@/lib/productLikes';
import EnquiryModal from '@/components/EnquiryModal';

interface ProductAttribute {
  id: string;
  product_id: string;
  attribute_id: string;
  value: string;
  attribute?: {
    id: string;
    name: string;
    slug: string;
    data_type: string;
    unit?: string;
    show_in_listing: boolean;
    display_order: number;
  };
}

interface Media {
  id: string;
  file_path: string;
  file_type: 'image' | 'video';
  file_name: string;
  display_order: number;
  is_default: boolean;
  active: boolean;
}

interface ActiveFlag {
  id: string;
  flag_name: string;
  flag_color: string;
  flag_icon?: string;
}

interface Product {
  id: string;
  title: string;
  price: number | null;
  short_description: string | null;
  long_description: string | null;
  category_name: string;
  dealer_name: string;
  sku: string | null;
  inventory_type: string;
  quantity: number | null;
  sold: boolean;
  active: boolean;
  likes_count?: number;
  attributes?: ProductAttribute[];
  media?: Media[];
  active_flags?: ActiveFlag[];
  showrooms?: Array<{
    id: string;
    name: string;
    city: string;
    state: string;
    address: string;
  }>;
}

interface Settings {
  enable_product_likes: boolean;
  enable_enquiry: boolean;
}

export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isUpdatingLike, setIsUpdatingLike] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchProduct();
      fetchSettings();
    }
  }, [params.id]);

  useEffect(() => {
    if (product) {
      setLiked(isProductLiked(product.id));
      setLikeCount(product.likes_count || 0);
    }
  }, [product]);

  const fetchProduct = async () => {
    try {
      const response = await api.get(`/products/${params.id}`);
      setProduct(response.data.data);
    } catch (error) {
      console.error('Failed to fetch product:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/settings');
      console.log('Product Detail - Settings fetched:', response.data.data);
      setSettings(response.data.data);
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    }
  };

  const handleLikeClick = async () => {
    if (isUpdatingLike || !product) return;
    
    setIsUpdatingLike(true);
    
    try {
      const newLikedState = toggleProductLike(product.id);
      setLiked(newLikedState);
      
      // Call API to update backend count
      if (newLikedState) {
        const response = await axios.post(`http://localhost:3001/api/products/${product.id}/like`);
        setLikeCount(response.data.data.likes_count);
      } else {
        const response = await axios.post(`http://localhost:3001/api/products/${product.id}/unlike`);
        setLikeCount(response.data.data.likes_count);
      }
    } catch (error) {
      console.error('Failed to update like:', error);
      // Revert on error
      if (product) {
        toggleProductLike(product.id);
        setLiked(!liked);
      }
    } finally {
      setIsUpdatingLike(false);
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Package className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            Product not found
          </h3>
          <div className="mt-6">
            <Link
              href="/"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Catalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            href="/"
            className="inline-flex items-center text-gray-700 hover:text-gray-900"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Catalog
          </Link>
        </div>
      </header>

      {/* Product Details */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
            {/* Product Media Gallery */}
            <div className="space-y-4">
              {/* Main Media Display */}
              <div className="relative aspect-square bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center overflow-hidden">
                {product.media && product.media.length > 0 ? (
                  product.media[selectedMediaIndex].file_type === 'image' ? (
                    <img
                      src={`http://localhost:3001${product.media[selectedMediaIndex].file_path.startsWith('/') ? '' : '/'}${product.media[selectedMediaIndex].file_path}`}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <video
                      src={`http://localhost:3001${product.media[selectedMediaIndex].file_path.startsWith('/') ? '' : '/'}${product.media[selectedMediaIndex].file_path}`}
                      controls
                      className="w-full h-full object-cover"
                    />
                  )
                ) : (
                  <Package className="h-32 w-32 text-gray-400" />
                )}
                
                {/* Like Button */}
                {settings?.enable_product_likes && (
                  <button
                    onClick={handleLikeClick}
                    className={`absolute top-4 right-4 p-3 rounded-full shadow-lg transition-all ${
                      liked
                        ? 'bg-red-500 text-white hover:bg-red-600'
                        : 'bg-white text-gray-600 hover:bg-gray-100'
                    } ${isUpdatingLike ? 'opacity-50 cursor-not-allowed' : ''}`}
                    disabled={isUpdatingLike}
                  >
                    <Heart
                      className="h-6 w-6"
                      fill={liked ? 'currentColor' : 'none'}
                    />
                  </button>
                )}
              </div>

              {/* Thumbnail Strip */}
              {product.media && product.media.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {product.media.map((media, index) => (
                    <button
                      key={media.id}
                      onClick={() => setSelectedMediaIndex(index)}
                      className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                        selectedMediaIndex === index
                          ? 'border-blue-500 ring-2 ring-blue-200'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {media.file_type === 'image' ? (
                        <img
                          src={`http://localhost:3001${media.file_path.startsWith('/') ? '' : '/'}${media.file_path}`}
                          alt={`${product.title} - ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <video
                          src={`http://localhost:3001${media.file_path.startsWith('/') ? '' : '/'}${media.file_path}`}
                          className="w-full h-full object-cover"
                          muted
                        />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div>
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {product.title}
                  </h1>
                  <p className="text-lg text-gray-600 mb-3">{product.category_name}</p>
                  
                  {/* Active Flags */}
                  {product.active_flags && product.active_flags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {product.active_flags.map((flag) => (
                        <span
                          key={flag.id}
                          className="inline-flex items-center px-3 py-1 text-sm font-semibold rounded"
                          style={{
                            backgroundColor: flag.flag_color || '#3B82F6',
                            color: '#FFFFFF',
                          }}
                        >
                          {flag.flag_name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                {product.sold && (
                  <span className="px-3 py-1 text-sm font-semibold rounded bg-red-100 text-red-800">
                    SOLD
                  </span>
                )}
              </div>

              {product.price && (
                <div className="mb-6">
                  <p className="text-4xl font-bold text-gray-900">
                    ₹{product.price.toLocaleString('en-IN')}
                  </p>
                  {/* Like Count */}
                  {settings?.enable_product_likes && likeCount > 0 && (
                    <div className="flex items-center mt-2 text-gray-600">
                      <Heart className="h-5 w-5 mr-1" fill="currentColor" />
                      <span className="text-sm font-medium">
                        {likeCount.toLocaleString('en-IN')} {likeCount === 1 ? 'like' : 'likes'}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {product.short_description && (
                <p className="text-lg text-gray-700 mb-6">
                  {product.short_description}
                </p>
              )}

              {/* Details */}
              <div className="border-t border-gray-200 pt-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Details
                </h3>
                <dl className="space-y-3">
                  {product.sku && (
                    <div className="flex">
                      <dt className="text-sm font-medium text-gray-500 w-32">
                        SKU:
                      </dt>
                      <dd className="text-sm text-gray-900">{product.sku}</dd>
                    </div>
                  )}
                  <div className="flex">
                    <dt className="text-sm font-medium text-gray-500 w-32">
                      Dealer:
                    </dt>
                    <dd className="text-sm text-gray-900">{product.dealer_name}</dd>
                  </div>
                  <div className="flex">
                    <dt className="text-sm font-medium text-gray-500 w-32">
                      Availability:
                    </dt>
                    <dd className="text-sm text-gray-900">
                      {product.sold
                        ? 'Sold'
                        : product.inventory_type === 'INFINITE'
                        ? 'In Stock'
                        : product.inventory_type === 'QUANTITY' && product.quantity
                        ? `${product.quantity} available`
                        : 'Available'}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Enquiry Button */}
              {settings?.enable_enquiry && !product.sold && (
                <button
                  onClick={() => setShowEnquiryForm(true)}
                  className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center"
                >
                  <Send className="mr-2 h-5 w-5" />
                  Enquire Now
                </button>
              )}
            </div>
          </div>

          {/* Description */}
          {product.long_description && (
            <div className="border-t border-gray-200 p-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Description
              </h3>
              <p className="text-gray-700 whitespace-pre-line">
                {product.long_description}
              </p>
            </div>
          )}

          {/* Product Specifications (Attributes) */}
          {product.attributes && product.attributes.length > 0 && (
            <div className="border-t border-gray-200 p-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Specifications
              </h3>
              <div className="bg-gray-50 rounded-lg p-6">
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                  {product.attributes
                    .sort((a, b) => {
                      const orderA = a.attribute?.display_order || 0;
                      const orderB = b.attribute?.display_order || 0;
                      return orderA - orderB;
                    })
                    .map((attr) => (
                      <div
                        key={attr.id}
                        className="flex flex-col sm:flex-row sm:items-center py-2 border-b border-gray-200 last:border-0"
                      >
                        <dt className="text-sm font-semibold text-gray-700 sm:w-1/2 mb-1 sm:mb-0">
                          {attr.attribute?.name}
                        </dt>
                        <dd className="text-sm text-gray-900 sm:w-1/2">
                          {/* Format value based on data type */}
                          {attr.attribute?.data_type === 'boolean' ? (
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                attr.value === 'true'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {attr.value === 'true' ? 'Yes' : 'No'}
                            </span>
                          ) : attr.attribute?.data_type === 'date' ? (
                            new Date(attr.value).toLocaleDateString('en-IN', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })
                          ) : (
                            <>
                              {attr.value}
                              {attr.attribute?.unit && (
                                <span className="text-gray-500 ml-1">
                                  {attr.attribute.unit}
                                </span>
                              )}
                            </>
                          )}
                        </dd>
                      </div>
                    ))}
                </dl>
              </div>
            </div>
          )}

          {/* Showrooms */}
          {product.showrooms && product.showrooms.length > 0 && (
            <div className="border-t border-gray-200 p-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <MapPin className="mr-2 h-5 w-5" />
                Available at these locations
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {product.showrooms.map((showroom) => (
                  <div
                    key={showroom.id}
                    className="border border-gray-200 rounded-lg p-4"
                  >
                    <h4 className="font-medium text-gray-900 mb-2">
                      {showroom.name}
                    </h4>
                    {showroom.address && (
                      <p className="text-sm text-gray-600 mb-1">
                        {showroom.address}
                      </p>
                    )}
                    <p className="text-sm text-gray-600">
                      {showroom.city}
                      {showroom.state && `, ${showroom.state}`}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Enquiry Modal */}
      <EnquiryModal
        isOpen={showEnquiryForm}
        onClose={() => setShowEnquiryForm(false)}
        productId={product.id}
        productName={product.title}
      />
    </div>
  );
}

