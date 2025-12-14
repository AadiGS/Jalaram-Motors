'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Package, Heart, Send } from 'lucide-react';
import axios from 'axios';
import { isProductLiked, toggleProductLike } from '@/lib/productLikes';
import EnquiryModal from './EnquiryModal';
import WatermarkedImage from './WatermarkedImage';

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
  };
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
  price: string | null;
  discounted_price?: string | null;
  short_description: string | null;
  category_name: string;
  dealer_name: string;
  active: boolean;
  sold: boolean;
  likes_count?: number;
  listing_attributes?: ProductAttribute[];
  default_media?: {
    file_path: string;
    file_type: string;
  } | null;
  active_flags?: ActiveFlag[];
}

interface ProductCardProps {
  product: Product;
  likesEnabled?: boolean;
  enquiryEnabled?: boolean;
}

export default function ProductCard({ product, likesEnabled = false, enquiryEnabled = false }: ProductCardProps) {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(product.likes_count || 0);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showEnquiry, setShowEnquiry] = useState(false);

  useEffect(() => {
    setLiked(isProductLiked(product.id));
    console.log('ProductCard - likesEnabled:', likesEnabled, 'product:', product.title);
  }, [product.id, likesEnabled]);

  const handleLikeClick = async (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation
    e.stopPropagation();
    
    if (isUpdating) return;
    
    setIsUpdating(true);
    let isMounted = true;
    
    try {
      const newLikedState = toggleProductLike(product.id);
      if (isMounted) setLiked(newLikedState);
      
      // Call API to update backend count
      if (newLikedState) {
        const response = await axios.post(`http://localhost:3001/api/products/${product.id}/like`);
        if (isMounted) setLikeCount(response.data.data.likes_count);
      } else {
        const response = await axios.post(`http://localhost:3001/api/products/${product.id}/unlike`);
        if (isMounted) setLikeCount(response.data.data.likes_count);
      }
    } catch (error) {
      console.error('Failed to update like:', error);
      // Revert on error
      if (isMounted) {
        toggleProductLike(product.id);
        setLiked(!liked);
      }
    } finally {
      if (isMounted) setIsUpdating(false);
    }
  };

  const handleEnquiryClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowEnquiry(true);
  };

  return (
    <Link
      href={`/products/${product.id}`}
      className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow overflow-hidden group"
    >
      {/* Product Image */}
      <div className="relative h-48 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center overflow-hidden">
        {product.default_media?.file_path ? (
          product.default_media.file_type === 'image' ? (
            <WatermarkedImage
              src={`http://localhost:3001${product.default_media.file_path.startsWith('/') ? '' : '/'}${product.default_media.file_path}`}
              alt={product.title}
              fill
              className="w-full h-full"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <video
              src={`http://localhost:3001${product.default_media.file_path.startsWith('/') ? '' : '/'}${product.default_media.file_path}`}
              className="w-full h-full object-cover"
              muted
            />
          )
        ) : (
          <Package className="h-16 w-16 text-gray-400" />
        )}
        
        {/* Active Flags */}
        {product.active_flags && product.active_flags.length > 0 && (
          <div className="absolute top-2 left-2 flex flex-wrap gap-1">
            {product.active_flags.map((flag) => (
              <span
                key={flag.id}
                className="px-2 py-1 text-xs font-semibold rounded shadow-sm"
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

        {/* Like Button - Top Right Corner */}
        {likesEnabled && (
          <button
            onClick={handleLikeClick}
            className={`absolute top-2 right-2 p-2 rounded-full shadow-lg transition-all z-10 ${
              liked
                ? 'bg-red-500 text-white hover:bg-red-600'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            } ${isUpdating ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={isUpdating}
            title={liked ? 'Unlike' : 'Like'}
          >
            <Heart
              className="h-5 w-5"
              fill={liked ? 'currentColor' : 'none'}
            />
          </button>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">
            {product.title}
          </h3>
          {product.sold && (
            <span className="ml-2 px-2 py-1 text-xs font-semibold rounded bg-red-100 text-red-800">
              SOLD
            </span>
          )}
        </div>

        {product.short_description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {product.short_description}
          </p>
        )}

        {/* Listing Attributes */}
        {product.listing_attributes && product.listing_attributes.length > 0 && (
          <div className="mb-3 space-y-1">
            {product.listing_attributes.slice(0, 2).map((attr) => (
              <div key={attr.id} className="flex items-center text-xs text-gray-600">
                <span className="font-medium text-gray-700 mr-1">
                  {attr.attribute?.name}:
                </span>
                <span>
                  {attr.value}
                  {attr.attribute?.unit && ` ${attr.attribute.unit}`}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between">
          <div>
            {product.price && (
              <div className="flex flex-col">
                {/* Show strikethrough price if discounted price exists and is different */}
                {product.discounted_price && 
                 product.discounted_price.trim() !== '' && 
                 product.discounted_price !== product.price ? (
                  <>
                    <p className="text-sm text-gray-500 line-through">
                      {isNaN(Number(product.price)) ? product.price : `₹${Number(product.price).toLocaleString('en-IN')}`}
                    </p>
                    <p className="text-xl font-bold text-green-600">
                      {isNaN(Number(product.discounted_price)) ? product.discounted_price : `₹${Number(product.discounted_price).toLocaleString('en-IN')}`}
                    </p>
                  </>
                ) : (
                  <p className="text-xl font-bold text-gray-900">
                    {isNaN(Number(product.price)) ? product.price : `₹${Number(product.price).toLocaleString('en-IN')}`}
                  </p>
                )}
              </div>
            )}
          </div>
          
          {/* Like Count */}
          {likesEnabled && likeCount > 0 && (
            <div className="flex items-center text-sm text-gray-500">
              <Heart className="h-4 w-4 mr-1" fill="currentColor" />
              <span>{likeCount.toLocaleString('en-IN')}</span>
            </div>
          )}
        </div>

        {/* Enquiry Button */}
        {enquiryEnabled && (
          <button
            onClick={handleEnquiryClick}
            className="mt-3 w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            <Send className="h-4 w-4 mr-2" />
            Enquire Now
          </button>
        )}
      </div>

      {/* Enquiry Modal */}
      <EnquiryModal
        isOpen={showEnquiry}
        onClose={() => setShowEnquiry(false)}
        productId={product.id}
        productName={product.title}
      />
    </Link>
  );
}

