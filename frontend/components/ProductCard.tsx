'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import * as LucideIcons from 'lucide-react';
import { Package, Heart, Mail, ArrowRight, Calculator } from 'lucide-react';
import axios from 'axios';
import { getApiUrl, getBaseUrl } from '@/lib/api';
import { isProductLiked, toggleProductLike } from '@/lib/productLikes';
import ProductEnquiryModal from './ProductEnquiryModal';
import WatermarkedImage from './WatermarkedImage';
import EmiCalculatorPopup from './EmiCalculatorPopup';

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
    icon?: string;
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
  category_id: string;
  category_name: string;
  dealer_name: string;
  active: boolean;
  sold: boolean;
  emi_not_available?: boolean;
  category_emi_disabled?: boolean;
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
  emiEnabled?: boolean;
}

// Helper to get icon component from lucide-react
const getIconComponent = (iconName?: string) => {
  if (!iconName) return LucideIcons.Package;
  
  // @ts-ignore - Dynamic icon lookup
  const IconComponent = LucideIcons[iconName];
  return IconComponent || LucideIcons.Package;
};

export default function ProductCard({ product, likesEnabled = false, enquiryEnabled = false, emiEnabled = false }: ProductCardProps) {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(product.likes_count || 0);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showEnquiry, setShowEnquiry] = useState(false);
  const [showEmiCalculator, setShowEmiCalculator] = useState(false);
  const productUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/products/${product.id}`;

  useEffect(() => {
    setLiked(isProductLiked(product.id));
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
        const response = await axios.post(`${getApiUrl()}/products/${product.id}/like`);
        if (isMounted) setLikeCount(response.data.data.likes_count);
      } else {
        const response = await axios.post(`${getApiUrl()}/products/${product.id}/unlike`);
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

  const handleEmiClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowEmiCalculator(true);
  };

  // Get product price for EMI calculation
  const getProductPrice = (): number => {
    const priceStr = product.discounted_price && product.discounted_price.trim() !== '' 
      ? product.discounted_price 
      : product.price;
    
    if (!priceStr) return 0;
    
    const numPrice = Number(priceStr);
    return isNaN(numPrice) ? 0 : numPrice;
  };

  // Get up to 4 listing attributes (with placeholders if less than 4)
  const displayAttributes = (() => {
    const attrs = product.listing_attributes || [];
    const result = [...attrs];
    
    // Add empty placeholders to ensure 4 slots for uniform height
    while (result.length < 4) {
      result.push({
        id: `placeholder-${result.length}`,
        product_id: product.id,
        attribute_id: '',
        value: '',
        attribute: undefined,
      });
    }
    
    return result.slice(0, 4);
  })();

  return (
    <>
    <Link
      href={`/products/${product.id}`}
      className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 flex flex-col h-full"
    >
      {/* Product Image - 16:9 Aspect Ratio */}
      <div className="relative aspect-video bg-gray-100 overflow-hidden">
        {product.default_media?.file_path ? (
          product.default_media.file_type === 'image' ? (
            <WatermarkedImage
              src={`${getBaseUrl()}${product.default_media.file_path.startsWith('/') ? '' : '/'}${product.default_media.file_path}`}
              alt={product.title}
              fill
              className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <video
              src={`${getBaseUrl()}${product.default_media.file_path.startsWith('/') ? '' : '/'}${product.default_media.file_path}`}
              className="w-full h-full object-cover"
              muted
            />
          )
        ) : (
          <div className="flex items-center justify-center h-full">
            <Package className="h-12 w-12 text-gray-300" />
          </div>
        )}
        
        {/* Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Active Flags */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          {product.active_flags?.map((flag) => (
            <span
              key={flag.id}
              className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-sm shadow-sm"
              style={{
                backgroundColor: flag.flag_color || '#3B82F6',
                color: '#FFFFFF',
              }}
            >
              {flag.flag_name}
            </span>
          ))}
          {product.sold && (
            <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-sm shadow-sm bg-red-600 text-white">
              SOLD
            </span>
          )}
        </div>

        {/* Like Button */}
        {likesEnabled && (
          <button
            onClick={handleLikeClick}
            className={`absolute top-3 right-3 p-2 rounded-full shadow-lg backdrop-blur-sm transition-all z-10 ${
              liked
                ? 'bg-red-500 text-white'
                : 'bg-white/90 text-gray-600 hover:bg-white'
            }`}
            disabled={isUpdating}
          >
            <Heart className={`h-4 w-4 ${liked ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      {/* Product Info */}
      <div className="p-5 flex flex-col flex-grow">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-primary group-hover:text-accent transition-colors line-clamp-1 font-heading">
            {product.title}
          </h3>
          <p className="text-sm text-gray-500 line-clamp-1 mt-1">
            {product.short_description || product.category_name}
          </p>
        </div>

        {/* Quick Specs Grid - Always 4 slots for uniform height */}
        <div className="grid grid-cols-2 gap-y-3 gap-x-4 mb-5 text-xs text-gray-600">
          {displayAttributes.map((attr, index) => {
            if (!attr.attribute) {
              // Empty placeholder
              return (
                <div key={`placeholder-${index}`} className="flex items-center gap-2 opacity-0">
                  <LucideIcons.Package className="h-3.5 w-3.5 text-accent" />
                  <span>-</span>
                </div>
              );
            }

            const IconComponent = getIconComponent(attr.attribute.icon);
            const displayValue = attr.attribute.unit 
              ? `${attr.value} ${attr.attribute.unit}`
              : attr.value;

            return (
              <div key={attr.id} className="flex items-center gap-2">
                <IconComponent className="h-3.5 w-3.5 text-accent flex-shrink-0" />
                <span className="truncate">{displayValue}</span>
              </div>
            );
          })}
        </div>

        <div className="mt-auto pt-4 border-t border-gray-100">
          <div className="flex items-end justify-between mb-4">
            <div>
              {product.price && (
                <div className="flex flex-col">
                  {product.discounted_price && 
                   product.discounted_price.trim() !== '' && 
                   product.discounted_price !== product.price ? (
                    <>
                      <span className="text-xs text-gray-400 line-through mb-0.5">
                        {isNaN(Number(product.price)) ? product.price : `₹${Number(product.price).toLocaleString('en-IN')}`}
                      </span>
                      <span className="text-xl font-bold text-primary">
                        {isNaN(Number(product.discounted_price)) ? product.discounted_price : `₹${Number(product.discounted_price).toLocaleString('en-IN')}`}
                      </span>
                    </>
                  ) : (
                    <span className="text-xl font-bold text-primary">
                      {isNaN(Number(product.price)) ? product.price : `₹${Number(product.price).toLocaleString('en-IN')}`}
                    </span>
                  )}
                </div>
              )}
            </div>
            {emiEnabled && getProductPrice() > 0 && !product.emi_not_available && !product.category_emi_disabled && (
              <button
                onClick={handleEmiClick}
                className="text-xs font-medium text-accent hover:underline cursor-pointer flex items-center gap-1"
              >
                <Calculator className="h-3.5 w-3.5" />
                Calculate EMI
              </button>
            )}
          </div>

          {/* Action Buttons */}
          <div className={enquiryEnabled ? "grid grid-cols-2 gap-3" : "grid grid-cols-1"}>
            {enquiryEnabled && (
              <button
                onClick={handleEnquiryClick}
                className="flex items-center justify-center px-3 py-2 border border-primary text-primary rounded-lg text-sm font-medium hover:bg-primary hover:text-white transition-colors"
              >
                <Mail className="h-4 w-4 mr-2" />
                Enquire Now
              </button>
            )}
            <button
              className="flex items-center justify-center px-3 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-light transition-colors"
            >
              Details
              <ArrowRight className="h-4 w-4 ml-2" />
            </button>
          </div>
        </div>
      </div>

    </Link>

    {/* Product Enquiry Modal - Outside Link to prevent navigation */}
    {showEnquiry && (
      <ProductEnquiryModal
        isOpen={showEnquiry}
        onClose={() => setShowEnquiry(false)}
        productId={product.id}
        productName={product.title}
        productUrl={productUrl}
      />
    )}

    {/* EMI Calculator Popup */}
    {showEmiCalculator && (
      <EmiCalculatorPopup
        productPrice={getProductPrice()}
        productName={product.title}
        onClose={() => setShowEmiCalculator(false)}
      />
    )}
    </>
  );
}

