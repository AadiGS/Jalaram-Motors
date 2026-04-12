'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Package,
  MapPin,
  Mail,
  Send,
  Heart,
  ChevronLeft,
  ChevronRight,
  X,
  Shield,
  CheckCircle,
  Clock,
  Share2,
  Maximize2,
  MessageCircle,
  Calculator
} from 'lucide-react';
import api from '@/lib/api';
import axios from 'axios';
import { getApiUrl, getBaseUrl } from '@/lib/api';
import { isProductLiked, toggleProductLike } from '@/lib/productLikes';
import ProductEnquiryModal from '@/components/ProductEnquiryModal';
import WatermarkedImage from '@/components/WatermarkedImage';
import { getWatermarkSettings } from '@/lib/settingsCache';
import EmiCalculatorPopup from '@/components/EmiCalculatorPopup';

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
  price: string | null;
  discounted_price?: string | null;
  short_description: string | null;
  long_description: string | null;
  category_id: string;
  category_name: string;
  dealer_name: string;
  sku: string | null;
  inventory_type: string;
  quantity: number | null;
  sold: boolean;
  active: boolean;
  emi_not_available?: boolean;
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

interface EmiSettings {
  is_enabled: boolean;
}

interface WatermarkSettings {
  enable_watermark: boolean;
  watermark_text: string;
  watermark_position_horizontal: 'left' | 'center' | 'right';
  watermark_position_vertical: 'top' | 'center' | 'bottom';
  watermark_opacity: number;
  watermark_color: string;
  watermark_font_size: number;
}

export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [emiSettings, setEmiSettings] = useState<EmiSettings | null>(null);
  const [categoryHierarchy, setCategoryHierarchy] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isUpdatingLike, setIsUpdatingLike] = useState(false);
  const [showImagePopup, setShowImagePopup] = useState(false);
  const [watermarkSettings, setWatermarkSettings] = useState<WatermarkSettings | null>(null);
  const [showEmiCalculator, setShowEmiCalculator] = useState(false);
  const productUrl = typeof window !== 'undefined' ? `${window.location.origin}/products/${params.id}` : '';

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      if (params.id) {
        try {
          const [productRes, settingsRes, emiRes] = await Promise.all([
            api.get(`/products/${params.id}`),
            axios.get(`${getApiUrl()}/settings`),
            axios.get(`${getApiUrl()}/emi/settings`)
          ]);
          
          if (isMounted) {
            const productData = productRes.data.data;
            setProduct(productData);
            setSettings(settingsRes.data.data);
            setEmiSettings(emiRes.data);

            // Fetch category hierarchy if product has category
            if (productData.category_id) {
              try {
                const categoryRes = await axios.get(`${getApiUrl()}/categories/${productData.category_id}/hierarchy`);
                setCategoryHierarchy(categoryRes.data.data || []);
              } catch (err) {
                console.error('Failed to fetch category hierarchy:', err);
              }
            }
          }
        } catch (error) {
          console.error('Failed to fetch data:', error);
        } finally {
          if (isMounted) {
            setLoading(false);
          }
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [params.id]);

  useEffect(() => {
    if (product) {
      setLiked(isProductLiked(product.id));
      setLikeCount(product.likes_count || 0);
    }
  }, [product]);

  useEffect(() => {
    const loadWatermarkSettings = async () => {
      try {
        const settings = await getWatermarkSettings();
        if (settings) {
          setWatermarkSettings(settings);
        }
      } catch (error) {
        console.error('Failed to load watermark settings:', error);
      }
    };
    loadWatermarkSettings();
  }, []);

  const handlePreviousImage = () => {
    if (!product?.media || product.media.length === 0) return;
    setSelectedMediaIndex((prev) => 
      prev === 0 ? product.media!.length - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    if (!product?.media || product.media.length === 0) return;
    setSelectedMediaIndex((prev) => 
      prev === product.media!.length - 1 ? 0 : prev + 1
    );
  };

  // Check if EMI is available for this product
  const isEmiAvailable = (): boolean => {
    // EMI must be enabled in settings
    if (!emiSettings?.is_enabled) return false;
    
    // Product must have a valid price
    if (!product?.price || product.sold) return false;
    
    // Check if product has emi_not_available flag
    if (product.emi_not_available) return false;
    
    // Check category hierarchy - if any category in hierarchy has emi_not_available, EMI is not available
    if (categoryHierarchy && categoryHierarchy.length > 0) {
      const hasEmiDisabledCategory = categoryHierarchy.some((cat: any) => cat.emi_not_available === true);
      if (hasEmiDisabledCategory) return false;
    }
    
    return true;
  };

  const handleImageClick = () => {
    if (product?.media && product.media.length > 0 && product.media[selectedMediaIndex].file_type === 'image') {
      setShowImagePopup(true);
    }
  };

  const closePopup = () => {
    setShowImagePopup(false);
  };

  // Keyboard navigation for popup
  useEffect(() => {
    if (!showImagePopup) return;

    let isMounted = true;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isMounted) return;
      
      if (e.key === 'Escape') {
        closePopup();
      } else if (e.key === 'ArrowLeft') {
        handlePreviousImage();
      } else if (e.key === 'ArrowRight') {
        handleNextImage();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    
    // Prevent body scroll when popup is open
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }

    return () => {
      isMounted = false;
      window.removeEventListener('keydown', handleKeyDown);
      if (typeof document !== 'undefined') {
        document.body.style.overflow = 'unset';
      }
    };
  }, [showImagePopup, selectedMediaIndex]);

  const [showLightbox, setShowLightbox] = useState(false);

  const handleLikeClick = async () => {
    if (isUpdatingLike || !product) return;
    
    setIsUpdatingLike(true);
    
    try {
      const newLikedState = toggleProductLike(product.id);
      setLiked(newLikedState);
      
      // Call API to update backend count
      if (newLikedState) {
        const response = await axios.post(`${getApiUrl()}/products/${product.id}/like`);
        setLikeCount(response.data.data.likes_count);
      } else {
        const response = await axios.post(`${getApiUrl()}/products/${product.id}/unlike`);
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
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Show 404 if product not found or deleted
  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="mb-8">
            <Package className="mx-auto h-24 w-24 text-gray-400" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Product Not Found
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            This product may have been removed or is no longer available.
          </p>
          <Link
            href="/"
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
          >
            <ArrowLeft className="mr-2 h-5 w-5" />
            Browse All Products
          </Link>
        </div>
      </div>
    );
  }

  // Show unavailable message if product is inactive
  if (product && !product.active) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="mb-8">
            <Package className="mx-auto h-24 w-24 text-yellow-500" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Product Unavailable
          </h1>
          <p className="text-lg text-gray-600 mb-2">
            <strong>{product.title}</strong>
          </p>
          <p className="text-gray-600 mb-8">
            This product is currently not available for viewing.
          </p>
          <Link
            href="/"
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
          >
            <ArrowLeft className="mr-2 h-5 w-5" />
            Browse Available Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link
            href="/"
            className="inline-flex items-center text-gray-700 hover:text-primary transition-colors"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Catalog
          </Link>
          <div className="flex items-center gap-4">
            <button className="text-gray-500 hover:text-primary transition-colors">
              <Share2 className="h-5 w-5" />
            </button>
            {settings?.enable_product_likes && (
              <button
                onClick={handleLikeClick}
                className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
                  liked
                    ? 'bg-red-50 text-red-600'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
                disabled={isUpdatingLike}
              >
                <Heart className={`h-5 w-5 ${liked ? 'fill-current' : ''}`} />
                <span className="text-sm font-medium">{likeCount}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Product Details */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
            {/* Product Media Gallery - Mosaic Layout */}
            <div className="p-6 lg:p-8 bg-gray-50">
              {product.media && product.media.length > 0 ? (
                <div className="grid grid-cols-4 grid-rows-4 gap-2 h-[300px] sm:h-[400px] lg:h-[500px]">
                  {/* Main Image (Large) */}
                  <div 
                    className="col-span-4 row-span-3 relative rounded-xl overflow-hidden cursor-pointer group shadow-sm"
                    onClick={() => setShowLightbox(true)}
                  >
                    {product.media[selectedMediaIndex].file_type === 'image' ? (
                      <WatermarkedImage
                        src={`${getBaseUrl()}${product.media[selectedMediaIndex].file_path.startsWith('/') ? '' : '/'}${product.media[selectedMediaIndex].file_path}`}
                        alt={product.title}
                        fill
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        priority
                      />
                    ) : (
                      <video
                        src={`${getBaseUrl()}${product.media[selectedMediaIndex].file_path.startsWith('/') ? '' : '/'}${product.media[selectedMediaIndex].file_path}`}
                        controls
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
                    <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <span className="bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 shadow-lg">
                        <Maximize2 className="h-3 w-3" />
                        View Fullscreen
                      </span>
                    </div>
                  </div>

                  {/* Thumbnails (Bottom Row) */}
                  {product.media.slice(0, 4).map((media, index) => (
                    <div
                      key={media.id}
                      onClick={() => setSelectedMediaIndex(index)}
                      className={`col-span-1 row-span-1 relative rounded-lg overflow-hidden cursor-pointer transition-all ${
                        selectedMediaIndex === index
                          ? 'ring-2 ring-accent ring-offset-2'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      {media.file_type === 'image' ? (
                        <WatermarkedImage
                          src={`${getBaseUrl()}${media.file_path.startsWith('/') ? '' : '/'}${media.file_path}`}
                          alt={`${product.title} - ${index + 1}`}
                          fill
                          className="w-full h-full object-cover"
                          sizes="25vw"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-900 flex items-center justify-center">
                          <div className="w-6 h-6 border-2 border-white rounded-full" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-[400px] flex items-center justify-center bg-gray-100 rounded-xl">
                  <Package className="h-24 w-24 text-gray-300" />
                </div>
              )}

              {/* Trust Signals */}
              <div className="mt-8 grid grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
                  <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Shield className="h-5 w-5 text-blue-600" />
                  </div>
                  <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wide">Certified</h4>
                  <p className="text-[10px] text-gray-500 mt-1">150+ Point Check</p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
                  <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                  <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wide">Warranty</h4>
                  <p className="text-[10px] text-gray-500 mt-1">6 Months Engine</p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
                  <div className="w-10 h-10 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Clock className="h-5 w-5 text-orange-600" />
                  </div>
                  <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wide">Fast Finance</h4>
                  <p className="text-[10px] text-gray-500 mt-1">30 Min Approval</p>
                </div>
              </div>
            </div>

            {/* Product Info */}
            <div className="p-6 lg:p-8 flex flex-col">
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                  <h1 className="text-3xl lg:text-4xl font-bold text-primary mb-2 font-heading">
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
                  {/* Show strikethrough price if discounted price exists and is different */}
                  {product.discounted_price && 
                   product.discounted_price.trim() !== '' && 
                   product.discounted_price !== product.price ? (
                    <div className="flex flex-col">
                      <p className="text-2xl text-gray-500 line-through">
                        {isNaN(Number(product.price)) ? product.price : `₹${Number(product.price).toLocaleString('en-IN')}`}
                      </p>
                      <p className="text-4xl font-bold text-green-600">
                        {isNaN(Number(product.discounted_price)) ? product.discounted_price : `₹${Number(product.discounted_price).toLocaleString('en-IN')}`}
                      </p>
                    </div>
                  ) : (
                    <p className="text-4xl font-bold text-gray-900">
                      {isNaN(Number(product.price)) ? product.price : `₹${Number(product.price).toLocaleString('en-IN')}`}
                    </p>
                  )}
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
                      <dt className="text-sm font-medium text-gray-500 w-24 sm:w-32">
                        SKU:
                      </dt>
                      <dd className="text-sm text-gray-900">{product.sku}</dd>
                    </div>
                  )}
                  <div className="flex">
                    <dt className="text-sm font-medium text-gray-500 w-24 sm:w-32">
                      Dealer:
                    </dt>
                    <dd className="text-sm text-gray-900">{product.dealer_name}</dd>
                  </div>
                  <div className="flex">
                    <dt className="text-sm font-medium text-gray-500 w-24 sm:w-32">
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
              <div className="space-y-3">
                {isEmiAvailable() && (
                  <button
                    onClick={() => setShowEmiCalculator(true)}
                    className="w-full px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center"
                  >
                    <Calculator className="mr-2 h-5 w-5" />
                    Calculate EMI
                  </button>
                )}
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
            <div className="border-t border-gray-200 p-4 sm:p-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Specifications
              </h3>
              <div className="bg-gray-50 rounded-lg p-4 sm:p-6">
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-3 sm:gap-x-6 gap-y-3 sm:gap-y-4">
                  {product.attributes
                    .filter((attr) => attr.attribute)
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

      {/* Image Popup Modal */}
      {showImagePopup && product.media && product.media.length > 0 && (
        <div 
          className="fixed inset-0 z-50 bg-black bg-opacity-95 flex items-center justify-center p-4"
          onClick={closePopup}
        >
          <div className="relative w-[90vw] h-[90vh] flex items-center justify-center">
            {/* Close Button */}
            <button
              onClick={closePopup}
              className="absolute top-4 right-4 p-2 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full text-white transition-all z-20"
              aria-label="Close"
            >
              <X className="h-8 w-8" />
            </button>

            {/* Image Counter */}
            <div className="absolute top-4 left-4 px-4 py-2 bg-black bg-opacity-50 rounded-full text-white z-20">
              {selectedMediaIndex + 1} / {product.media.length}
            </div>

            {/* Previous Button */}
            {product.media.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handlePreviousImage();
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white bg-opacity-20 hover:bg-opacity-40 rounded-full text-white transition-all z-20"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-10 w-10" />
              </button>
            )}

            {/* Image Display */}
            <div 
              className="relative w-full h-full flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              {product.media[selectedMediaIndex].file_type === 'image' ? (
                <WatermarkedImage
                  src={`${getBaseUrl()}${product.media[selectedMediaIndex].file_path.startsWith('/') ? '' : '/'}${product.media[selectedMediaIndex].file_path}`}
                  alt={product.title}
                  fill
                  className="w-full h-full"
                  style={{ objectFit: 'contain' }}
                  sizes="90vw"
                  priority
                />
              ) : (
                <video
                  src={`${getBaseUrl()}${product.media[selectedMediaIndex].file_path.startsWith('/') ? '' : '/'}${product.media[selectedMediaIndex].file_path}`}
                  controls
                  className="max-w-full max-h-full"
                />
              )}
            </div>

            {/* Next Button */}
            {product.media.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleNextImage();
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white bg-opacity-20 hover:bg-opacity-40 rounded-full text-white transition-all z-20"
                aria-label="Next image"
              >
                <ChevronRight className="h-10 w-10" />
              </button>
            )}

            {/* Keyboard hint */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-black bg-opacity-50 rounded-full text-white text-sm z-20">
              Use ← → arrow keys or click arrows to navigate
            </div>
          </div>
        </div>
      )}

      {/* Sticky Contact Bar (Mobile) */}
      {settings?.enable_enquiry && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-3 sm:p-4 md:hidden z-40 flex gap-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
          <button
            onClick={() => setShowEnquiryForm(true)}
            className="flex-1 flex items-center justify-center px-4 py-3 bg-primary text-white rounded-xl font-bold text-sm active:bg-primary-light shadow-lg shadow-primary/30"
          >
            <Mail className="h-4 w-4 mr-2" />
            Enquire Now
          </button>
        </div>
      )}

      {/* Lightbox Modal */}
      {showImagePopup && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center">
          <button
            onClick={() => setShowImagePopup(false)}
            className="absolute top-4 right-4 p-2 text-white/70 hover:text-white transition-colors z-50"
          >
            <X className="h-8 w-8" />
          </button>
          
          <div className="relative w-full h-full flex items-center justify-center p-4">
            {/* Previous Button */}
            {product.media && product.media.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handlePreviousImage();
                }}
                className="absolute left-4 p-4 text-white/50 hover:text-white transition-colors z-50"
              >
                <ChevronLeft className="h-12 w-12" />
              </button>
            )}

            {/* Image */}
            <div className="w-full h-full max-w-7xl max-h-[90vh] flex items-center justify-center">
              {product.media && product.media[selectedMediaIndex].file_type === 'image' ? (
                <div className="relative">
                  <img
                    src={`${getBaseUrl()}${product.media[selectedMediaIndex].file_path}`}
                    alt={product.title}
                    className="max-w-full max-h-full object-contain"
                    style={{ maxHeight: '90vh' }}
                    onError={(e) => {
                      console.error('Failed to load image:', `${getBaseUrl()}${product.media?.[selectedMediaIndex]?.file_path}`);
                    }}
                    onLoad={() => {
                      console.log('Image loaded successfully:', `${getBaseUrl()}${product.media?.[selectedMediaIndex]?.file_path}`);
                    }}
                  />
                  {/* Watermark Overlay */}
                  {watermarkSettings?.enable_watermark && watermarkSettings.watermark_text && (
                    <div
                      style={{
                        position: 'absolute',
                        pointerEvents: 'none',
                        color: watermarkSettings.watermark_color,
                        opacity: watermarkSettings.watermark_opacity / 100,
                        fontSize: `${watermarkSettings.watermark_font_size}px`,
                        fontWeight: 'bold',
                        textShadow: '1px 1px 2px rgba(0,0,0,0.5), -1px -1px 2px rgba(0,0,0,0.5)',
                        padding: '0.5rem',
                        zIndex: 10,
                        ...(watermarkSettings.watermark_position_horizontal === 'left'
                          ? { left: '0' }
                          : watermarkSettings.watermark_position_horizontal === 'right'
                          ? { right: '0' }
                          : { left: '50%', transform: 'translateX(-50%)' }),
                        ...(watermarkSettings.watermark_position_vertical === 'top'
                          ? { top: '0' }
                          : watermarkSettings.watermark_position_vertical === 'bottom'
                          ? { bottom: '0' }
                          : { top: '50%', transform: watermarkSettings.watermark_position_horizontal === 'center' ? 'translate(-50%, -50%)' : 'translateY(-50%)' }),
                      }}
                    >
                      {watermarkSettings.watermark_text}
                    </div>
                  )}
                </div>
              ) : (
                <video
                  src={`${getBaseUrl()}${product.media && product.media[selectedMediaIndex].file_path}`}
                  controls
                  className="max-w-full max-h-full object-contain"
                />
              )}
            </div>

            {/* Next Button */}
            {product.media && product.media.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleNextImage();
                }}
                className="absolute right-4 p-4 text-white/50 hover:text-white transition-colors z-50"
              >
                <ChevronRight className="h-12 w-12" />
              </button>
            )}
            
            {/* Counter */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/70 font-medium tracking-widest">
              {selectedMediaIndex + 1} / {product.media?.length}
            </div>
          </div>
        </div>
      )}

      {/* Product Enquiry Modal */}
      {product && (
        <ProductEnquiryModal
          isOpen={showEnquiryForm}
          onClose={() => setShowEnquiryForm(false)}
          productId={product.id}
          productName={product.title}
          productUrl={productUrl}
        />
      )}

      {/* EMI Calculator Popup */}
      {product && showEmiCalculator && (
        <EmiCalculatorPopup
          productPrice={
            product.discounted_price && product.discounted_price.trim() !== '' 
              ? Number(product.discounted_price) 
              : Number(product.price)
          }
          productName={product.title}
          onClose={() => setShowEmiCalculator(false)}
        />
      )}
    </div>
  );
}

