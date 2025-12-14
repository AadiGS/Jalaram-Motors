'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Filter, Package, ChevronRight } from 'lucide-react';
import api from '@/lib/api';
import axios from 'axios';
import Carousel from '@/components/Carousel';
import Footer from '@/components/Footer';
import DealerSelector from '@/components/DealerSelector';
import CategoryTree from '@/components/CategoryTree';
import ProductCard from '@/components/ProductCard';
import TestimonialCarousel from '@/components/TestimonialCarousel';
import StructuredData from '@/components/StructuredData';
import WelcomePopup from '@/components/WelcomePopup';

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
  listing_attributes?: ProductAttribute[];
  default_media?: {
    file_path: string;
    file_type: string;
  } | null;
  active_flags?: ActiveFlag[];
}

interface Category {
  id: string;
  name: string;
  slug: string;
  parent_category_id?: string | null;
}

interface FilterableAttribute {
  id: string;
  name: string;
  slug: string;
  data_type: string;
  options?: string[];
}

interface PriceRange {
  min: number;
  max: number;
}

interface Settings {
  site_name: string;
  company_logo_url: string | null;
  products_per_page: number;
  enable_product_likes: boolean;
  enable_enquiry: boolean;
}

export default function HomePage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filterableAttributes, setFilterableAttributes] = useState<FilterableAttribute[]>([]);
  const [priceRange, setPriceRange] = useState<PriceRange>({ min: 0, max: 10000000 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDealerId, setSelectedDealerId] = useState<string>('');
  const [attributeFilters, setAttributeFilters] = useState<Record<string, string>>({});
  const [priceFilter, setPriceFilter] = useState<{ min: number; max: number }>({ min: 0, max: 10000000 });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  useEffect(() => {
    fetchSettings();
  }, []);

  useEffect(() => {
    if (selectedDealerId) {
      fetchData();
      fetchFilterData();
    }
  }, [page, search, selectedCategory, selectedDealerId, attributeFilters, priceFilter]);

  const fetchSettings = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/settings');
      console.log('Settings fetched:', response.data.data);
      setSettings(response.data.data);
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    }
  };

  const fetchData = async () => {
    try {
      const params: any = {
        page,
        limit: settings?.products_per_page || 15,
        search: search || undefined,
        category_id: selectedCategory || undefined,
        dealer_id: selectedDealerId || undefined,
        active: true,
        visibility: 'public',
        excludeInactiveCategories: true,
      };

      // Add price filter
      if (priceFilter.min > 0 || priceFilter.max < 10000000) {
        params.min_price = priceFilter.min;
        params.max_price = priceFilter.max;
      }

      // Add attribute filters
      Object.entries(attributeFilters).forEach(([key, value]) => {
        if (value) {
          params[`attr_${key}`] = value;
        }
      });

      const [productsRes, categoriesRes] = await Promise.all([
        api.get('/products', { params }),
        api.get('/categories/public'),
      ]);

      setProducts(productsRes.data.data || []);
      setCategories(categoriesRes.data.data || []);
      
      if (productsRes.data.pagination) {
        setTotalPages(productsRes.data.pagination.totalPages);
        setTotalProducts(productsRes.data.pagination.total || 0);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFilterData = async () => {
    try {
      // Fetch filterable attributes (those with allow_filter = true)
      const attributesRes = await api.get('/categories/filterable-attributes');
      setFilterableAttributes(attributesRes.data.data || []);

      // Fetch price range based on current products
      const priceRes = await api.get('/products/price-range', {
        params: {
          dealer_id: selectedDealerId,
          category_id: selectedCategory || undefined,
          excludeInactiveCategories: true,
        },
      });
      
      if (priceRes.data.data) {
        setPriceRange(priceRes.data.data);
        setPriceFilter({
          min: priceRes.data.data.min,
          max: priceRes.data.data.max,
        });
      }
    } catch (error) {
      console.error('Failed to fetch filter data:', error);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchData();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* SEO Structured Data */}
      <StructuredData type="organization" />
      
      {/* Welcome Popup */}
      <WelcomePopup />
      
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            {/* Site Logo & Name */}
            <div className="flex items-center gap-3">
              {settings?.company_logo_url && (
                <img
                  src={`http://localhost:3001${settings.company_logo_url}`}
                  alt={settings.site_name || 'Logo'}
                  className="h-10 w-10 object-contain"
                />
              )}
              <h1 className="text-2xl font-bold text-gray-900">
                {settings?.site_name || 'Catalog Store'}
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <nav className="flex space-x-4">
                <Link href="/" className="text-gray-700 hover:text-gray-900 font-semibold">
                  Home
                </Link>
                <Link href="/about" className="text-gray-700 hover:text-gray-900">
                  About Us
                </Link>
                <Link href="/contact" className="text-gray-700 hover:text-gray-900">
                  Contact
                </Link>
              </nav>
              <DealerSelector onDealerChange={(dealerId) => {
                setSelectedDealerId(dealerId);
                setPage(1);
              }} />
            </div>
          </div>
        </div>
      </header>

      {/* Carousel - Below Header */}
      <Carousel />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar - Search & Filters */}
          <aside className="lg:w-64 flex-shrink-0">
            {/* Search Bar */}
            <div className="bg-white rounded-lg shadow p-4 mb-4">
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search products..."
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </form>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Filter className="h-5 w-5 mr-2" />
                Filters
              </h3>

              {/* Categories Filter - Nested Tree */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-700 mb-3">
                  Categories
                </h4>
                <CategoryTree
                  categories={categories}
                  selectedCategory={selectedCategory}
                  onSelectCategory={(categoryId) => {
                    setSelectedCategory(categoryId);
                    setPage(1);
                  }}
                />
              </div>

              {/* Price Range Filter */}
              {priceRange.max > priceRange.min && (
                <div className="mb-6 border-t pt-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">
                    Price Range
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs text-gray-600">Min Price</label>
                      <input
                        type="number"
                        min={priceRange.min}
                        max={priceRange.max}
                        value={priceFilter.min}
                        onChange={(e) => {
                          const value = parseInt(e.target.value) || priceRange.min;
                          setPriceFilter(prev => ({ ...prev, min: value }));
                          setPage(1);
                        }}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-600">Max Price</label>
                      <input
                        type="number"
                        min={priceRange.min}
                        max={priceRange.max}
                        value={priceFilter.max}
                        onChange={(e) => {
                          const value = parseInt(e.target.value) || priceRange.max;
                          setPriceFilter(prev => ({ ...prev, max: value }));
                          setPage(1);
                        }}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div className="text-xs text-gray-500">
                      ₹{priceFilter.min.toLocaleString('en-IN')} - ₹{priceFilter.max.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              )}

              {/* Attribute Filters */}
              {filterableAttributes.length > 0 && (
                <div className="border-t pt-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">
                    Attributes
                  </h4>
                  <div className="space-y-4">
                    {filterableAttributes.map((attr) => (
                      <div key={attr.id}>
                        <label className="text-xs text-gray-600">{attr.name}</label>
                        {attr.data_type === 'select' && attr.options ? (
                          <select
                            value={attributeFilters[attr.slug] || ''}
                            onChange={(e) => {
                              setAttributeFilters(prev => ({
                                ...prev,
                                [attr.slug]: e.target.value
                              }));
                              setPage(1);
                            }}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">All</option>
                            {attr.options.map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            value={attributeFilters[attr.slug] || ''}
                            onChange={(e) => {
                              setAttributeFilters(prev => ({
                                ...prev,
                                [attr.slug]: e.target.value
                              }));
                              setPage(1);
                            }}
                            placeholder={`Filter by ${attr.name.toLowerCase()}`}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {search && (
                <button
                  onClick={() => {
                    setSearch('');
                    setSelectedCategory('');
                    setPage(1);
                  }}
                  className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-200"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </aside>

          {/* Products Grid */}
          <main className="flex-1">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-gray-500">Loading products...</div>
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg shadow">
                <Package className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">
                  No products found
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Try adjusting your search or filters
                </p>
              </div>
            ) : (
              <>
                <div className="mb-4 text-sm text-gray-600">
                  Showing {products.length} products
                  {search && ` for "${search}"`}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      likesEnabled={settings?.enable_product_likes || false}
                      enquiryEnabled={settings?.enable_enquiry || false}
                    />
                  ))}
                </div>

                {/* Pagination - Only show if more products than per-page setting */}
                {totalProducts > (settings?.products_per_page || 15) && totalPages > 1 && (
                  <div className="mt-8 flex justify-center">
                    <nav className="inline-flex rounded-md shadow-sm -space-x-px">
                      <button
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="relative inline-flex items-center px-4 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Previous
                      </button>
                      <span className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                        Page {page} of {totalPages}
                      </span>
                      <button
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        className="relative inline-flex items-center px-4 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Next
                      </button>
                    </nav>
                  </div>
                )}
                
                {/* Show total count */}
                <div className="mt-4 text-center text-sm text-gray-600">
                  Showing {products.length} of {totalProducts} product{totalProducts !== 1 ? 's' : ''}
                </div>
              </>
            )}
          </main>
        </div>
      </div>

      {/* Testimonials Carousel */}
      <TestimonialCarousel />

      {/* Footer */}
      <Footer selectedDealerId={null} />
    </div>
  );
}
