'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Search, Filter, Package, ChevronRight, Menu, X, SlidersHorizontal } from 'lucide-react';
import api, { getBaseUrl, getApiUrl } from '@/lib/api';
import axios from 'axios';
import HeroSearch from '@/components/HeroSearch';
import Footer from '@/components/Footer';
import DealerSelector from '@/components/DealerSelector';
import CategoryTree from '@/components/CategoryTree';
import ProductCard from '@/components/ProductCard';
import TestimonialCarousel from '@/components/TestimonialCarousel';
import StructuredData from '@/components/StructuredData';
import WelcomePopup from '@/components/WelcomePopup';
import MobileMenu from '@/components/MobileMenu';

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
  category_id: string;
  category_name: string;
  dealer_name: string;
  active: boolean;
  sold: boolean;
  emi_not_available?: boolean;
  category_emi_disabled?: boolean;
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
  available_values?: string[];
}

interface Settings {
  site_name: string;
  company_logo_url: string | null;
  products_per_page: number;
  enable_product_likes: boolean;
  enable_enquiry: boolean;
}

interface EmiSettings {
  is_enabled: boolean;
}

export default function HomePage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [emiSettings, setEmiSettings] = useState<EmiSettings | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filterableAttributes, setFilterableAttributes] = useState<FilterableAttribute[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDealerId, setSelectedDealerId] = useState<string>('');
  const [attributeFilters, setAttributeFilters] = useState<Record<string, string>>({});
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const isFirstPageRender = useRef(true);

  // Read URL params on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const searchParam = params.get('search');
      const maxPriceParam = params.get('max_price');
      
      if (searchParam) setSearch(searchParam);
      if (maxPriceParam) setMaxPrice(maxPriceParam);
    }
  }, []);

  // Optimized: Fetch settings and set default dealer
  useEffect(() => {
    const initializeData = async () => {
      try {        
        const [settingsResponse, emiResponse] = await Promise.all([
          axios.get(`${getApiUrl()}/settings`),
          axios.get(`${getApiUrl()}/emi/settings`)
        ]);
        
        const loadedSettings = settingsResponse.data.data;
        setSettings(loadedSettings);
        setEmiSettings(emiResponse.data);
        
        // Set default dealer from settings if not already selected
        if (!selectedDealerId && loadedSettings.default_dealer_id) {          setSelectedDealerId(loadedSettings.default_dealer_id);
        }
      } catch (error) {
        console.error('Failed to fetch settings:', error);      }
    };

    initializeData();
  }, []);

  // Separate effect to trigger fetch when both dealer and settings are ready
  useEffect(() => {    
    if (selectedDealerId && settings) {      fetchDataAndFilters();
    }
  }, [selectedDealerId, settings]);

  // Effect for pagination, search, filters (NOT settings)
  // Debounced search effect (triggers after 500ms of no typing)
  useEffect(() => {
    if (!selectedDealerId || !settings) return;
    
    // Set up debounce timer for search
    const debounceTimer = setTimeout(() => {
      // Reset to page 1 when search changes (to show results from beginning)
      if (page !== 1) {
        setPage(1);
      } else {
        // Only fetch if already on page 1 (otherwise page change will trigger fetch)
        fetchData();
      }
    }, 500); // Wait 500ms after user stops typing
    
    // Cleanup: cancel the timer if user types again
    return () => clearTimeout(debounceTimer);
  }, [search]);
  
  // Immediate fetch for page changes (no debounce)
  useEffect(() => {
    if (!selectedDealerId || !settings) return;
    
    fetchData(); // Only fetch products, not filter data
  }, [page, selectedDealerId]);
  
  // Re-fetch filters when category changes (to show relevant attributes)
  useEffect(() => {
    if (!selectedDealerId || !settings) return;
    
    fetchFilterData(); // Update available filters based on category
  }, [selectedCategory]);
  
  // Reset to page 1 and fetch when filters change
  useEffect(() => {
    if (!selectedDealerId || !settings) return;
    
    if (page !== 1) {
      setPage(1); // This will trigger the page effect above
    } else {
      fetchData();
    }
  }, [selectedCategory, attributeFilters, maxPrice]);

  // Scroll to products section when page changes (skip on initial mount)
  useEffect(() => {
    if (isFirstPageRender.current) {
      isFirstPageRender.current = false;
      return;
    }
    const el = document.getElementById('products-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo(0, 0);
    }
  }, [page]);

  const fetchDataAndFilters = async () => {    
    setLoading(true);
    try {
      await Promise.all([
        fetchData(),
        fetchFilterData(),
      ]);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchData = async () => {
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
    if (maxPrice) {
      params.price_max = parseInt(maxPrice);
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
  };

  const fetchFilterData = async () => {
    try {
      // Fetch filterable attributes (those with allow_filter = true)
      // If category is selected, only get attributes for that category and its parents
      const params: any = {};
      if (selectedCategory) {
        params.category_id = selectedCategory;
      }
      
      const attributesRes = await api.get('/categories/filterable-attributes', { params });
      setFilterableAttributes(attributesRes.data.data || []);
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
      
      {/* Mobile Menu */}
      <MobileMenu 
        isOpen={mobileMenuOpen} 
        onClose={() => setMobileMenuOpen(false)} 
        siteName={settings?.site_name || 'Jalaram Motors'}
      />
      
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            {/* Mobile Menu Button */}
            <button
              type="button"
              className="lg:hidden -ml-2 p-2 rounded-md text-gray-700 hover:text-gray-900 hover:bg-gray-100"
              onClick={() => setMobileMenuOpen(true)}
            >
              <span className="sr-only">Open menu</span>
              <Menu className="h-6 w-6" aria-hidden="true" />
            </button>

            {/* Site Logo & Name */}
            <div className="flex items-center gap-2 sm:gap-3">
              {settings?.company_logo_url && (
                <img
                  src={`${getBaseUrl()}${settings.company_logo_url}`}
                  alt={settings.site_name || 'Logo'}
                  className="h-8 w-8 sm:h-10 sm:w-10 object-contain"
                />
              )}
              <h1 className="text-lg sm:text-2xl font-bold text-gray-900 truncate">
                {settings?.site_name || 'Jalaram Motors'}
              </h1>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-4">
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

            {/* Mobile: Just Dealer Selector */}
            <div className="lg:hidden">
              <DealerSelector onDealerChange={(dealerId) => {
                setSelectedDealerId(dealerId);
                setPage(1);
              }} />
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <HeroSearch />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12">
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-8">

          {/* Sidebar - always visible on desktop, collapsible on mobile/tablet */}
          <aside className={`lg:w-64 flex-shrink-0 ${filtersOpen ? 'block' : 'hidden'} lg:block`}>
            <div className="bg-white rounded-lg shadow p-4 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <Filter className="h-5 w-5 mr-2" />
                  Filters
                </h3>
                <div className="flex items-center gap-2">
                  {/* Clear All — shown when any filter active */}
                  {(search || selectedCategory || maxPrice ||
                    Object.keys(attributeFilters).some(k => attributeFilters[k])) && (
                    <button
                      onClick={() => {
                        setSearch('');
                        setSelectedCategory('');
                        setAttributeFilters({});
                        setMaxPrice('');
                        setPage(1);
                      }}
                      className="px-3 py-1 bg-red-600 text-white rounded-md text-xs font-medium hover:bg-red-700 transition-colors"
                    >
                      Clear All
                    </button>
                  )}
                  {/* Close button — mobile/tablet only */}
                  <button
                    className="lg:hidden p-1 rounded text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                    onClick={() => setFiltersOpen(false)}
                    aria-label="Close filters"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Categories Filter */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-700 mb-3">Categories</h4>
                <CategoryTree
                  categories={categories}
                  selectedCategory={selectedCategory}
                  onSelectCategory={(categoryId) => {
                    setSelectedCategory(categoryId);
                    setPage(1);
                  }}
                />
              </div>

              {/* Attribute Filters */}
              {filterableAttributes.length > 0 && (
                <div className="border-t pt-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Attributes</h4>
                  <div className="space-y-4">
                    {filterableAttributes.map((attr) => (
                      <div key={attr.id}>
                        <label className="text-xs text-gray-600">{attr.name}</label>
                        {attr.available_values && attr.available_values.length > 0 ? (
                          <select
                            value={attributeFilters[attr.slug] || ''}
                            onChange={(e) => {
                              setAttributeFilters(prev => ({ ...prev, [attr.slug]: e.target.value }));
                              setPage(1);
                            }}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">All</option>
                            {attr.available_values.map((value: string) => (
                              <option key={value} value={value}>{value}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            value={attributeFilters[attr.slug] || ''}
                            onChange={(e) => {
                              setAttributeFilters(prev => ({ ...prev, [attr.slug]: e.target.value }));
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
            </div>
          </aside>

          {/* Products Grid */}
          <main id="products-section" className="flex-1 min-w-0">
            {/* Mobile filter toggle bar — hidden on desktop */}
            <div className="flex items-center justify-between mb-4 lg:hidden">
              <p className="text-sm text-gray-600">
                {loading ? 'Loading…' : `${totalProducts} product${totalProducts !== 1 ? 's' : ''}`}
              </p>
              <button
                onClick={() => setFiltersOpen(prev => !prev)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
                {/* Badge showing active filter count */}
                {(() => {
                  const count = [
                    search, selectedCategory, maxPrice,
                    ...Object.values(attributeFilters).filter(Boolean),
                  ].filter(Boolean).length;
                  return count > 0 ? (
                    <span className="ml-0.5 inline-flex items-center justify-center h-4 w-4 rounded-full bg-blue-600 text-white text-xs font-bold">
                      {count}
                    </span>
                  ) : null;
                })()}
              </button>
            </div>

            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-gray-500">Loading products...</div>
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg shadow">
                <Package className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No products found</h3>
                <p className="mt-1 text-sm text-gray-500">Try adjusting your search or filters</p>
              </div>
            ) : (
              <>
                <div className="hidden lg:block mb-4 text-sm text-gray-600">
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
                      emiEnabled={emiSettings?.is_enabled || false}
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
                  {search ? (
                    <>
                      Found <span className="font-semibold text-gray-900">{totalProducts}</span> product{totalProducts !== 1 ? 's' : ''} matching "{search}"
                      {totalPages > 1 && <> (showing page {page} of {totalPages})</>}
                    </>
                  ) : (
                    <>
                      Showing {products.length} of {totalProducts} product{totalProducts !== 1 ? 's' : ''}
                    </>
                  )}
                </div>
              </>
            )}
          </main>
        </div>
      </div>

      {/* Testimonials Carousel */}
      <TestimonialCarousel />

      {/* SEO Content Section */}
      <section className="bg-white border-t border-gray-100 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Headline */}
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
              Gujarat's Trusted Second Hand Car Dealer
            </h2>
            <p className="text-gray-600 max-w-3xl mx-auto text-sm sm:text-base leading-relaxed">
              Looking to buy a second hand car in Gujarat? Jalaram Motors is your trusted
              destination for certified pre-owned vehicles across Anand, Ahmedabad, Vadodara,
              Surat, and Rajkot. Browse quality used cars with transparent pricing, warranty
              assurance, and easy EMI options.
            </p>
          </div>

          {/* Why Choose Us */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-12">
            <div className="bg-blue-50 rounded-xl p-5 text-center">
              <div className="text-blue-600 font-bold text-lg mb-1">Certified & Inspected</div>
              <p className="text-sm text-gray-600">
                Every pre-owned car undergoes a thorough multi-point quality inspection before
                listing, so you buy with confidence.
              </p>
            </div>
            <div className="bg-blue-50 rounded-xl p-5 text-center">
              <div className="text-blue-600 font-bold text-lg mb-1">Transparent Pricing</div>
              <p className="text-sm text-gray-600">
                No hidden charges. Get the best price on second hand cars in Gujarat with clear
                documentation and honest valuations.
              </p>
            </div>
            <div className="bg-blue-50 rounded-xl p-5 text-center">
              <div className="text-blue-600 font-bold text-lg mb-1">Easy EMI Available</div>
              <p className="text-sm text-gray-600">
                Flexible finance and EMI plans on most used cars. Drive home your dream car
                without stretching your budget.
              </p>
            </div>
          </div>

          {/* City Coverage */}
          <div className="bg-gray-50 rounded-xl p-6 sm:p-8 mb-12">
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 text-center">
              Buy Pre-Owned Cars Across Gujarat
            </h3>
            <p className="text-sm text-gray-500 text-center mb-5">
              We serve customers from all major cities in Gujarat
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-center text-sm">
              {[
                'Anand', 'Ahmedabad', 'Vadodara', 'Surat', 'Rajkot',
                'Gandhinagar', 'Bharuch', 'Nadiad', 'Kheda', 'Navsari',
              ].map((city) => (
                <div
                  key={city}
                  className="bg-white rounded-lg py-2 px-3 text-gray-700 font-medium shadow-sm border border-gray-100"
                >
                  Used Cars in {city}
                </div>
              ))}
            </div>
          </div>

          {/* FAQ */}
          <div className="max-w-3xl mx-auto">
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-6 text-center">
              Frequently Asked Questions
            </h3>
            <div className="space-y-3">
              {[
                {
                  q: 'Where can I buy a second hand car in Gujarat?',
                  a: 'Jalaram Motors has showrooms across Gujarat including Anand, Ahmedabad, and Vadodara. Browse our full inventory online and visit your nearest branch to inspect the vehicle before purchase.',
                },
                {
                  q: 'Are the used cars certified and quality-checked?',
                  a: 'Yes, every pre-owned vehicle at Jalaram Motors goes through a thorough multi-point quality inspection. We offer certified used cars with warranty and transparent pricing with no hidden charges.',
                },
                {
                  q: 'Do you offer EMI or financing options for used cars?',
                  a: 'Yes, we provide easy EMI and financing options for most of our pre-owned vehicles. Contact our team at any showroom or reach us online to know the latest EMI schemes available.',
                },
                {
                  q: 'What brands of used cars are available at Jalaram Motors?',
                  a: 'We stock a wide range of certified pre-owned cars including hatchbacks, sedans, SUVs, MUVs, and luxury cars from brands like Maruti, Hyundai, Honda, Toyota, Tata, Mahindra, and more — all available across Gujarat.',
                },
                {
                  q: 'How do I sell my car to Jalaram Motors?',
                  a: 'You can contact us at any of our Gujarat showrooms to get a free valuation for your used car. We offer competitive prices and a hassle-free process to purchase your pre-owned vehicle.',
                },
              ].map(({ q, a }, i) => (
                <details
                  key={i}
                  className="bg-gray-50 rounded-lg p-4 sm:p-5 group border border-gray-100"
                >
                  <summary className="font-medium text-gray-900 cursor-pointer list-none flex justify-between items-center gap-2">
                    <span>{q}</span>
                    <ChevronRight className="h-4 w-4 text-gray-400 flex-shrink-0 group-open:rotate-90 transition-transform" />
                  </summary>
                  <p className="mt-3 text-sm text-gray-600 leading-relaxed">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>

        {/* FAQPage structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: [
                {
                  '@type': 'Question',
                  name: 'Where can I buy a second hand car in Gujarat?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'Jalaram Motors has showrooms across Gujarat including Anand, Ahmedabad, and Vadodara. Browse our full inventory online and visit your nearest branch to inspect the vehicle before purchase.',
                  },
                },
                {
                  '@type': 'Question',
                  name: 'Are the used cars certified and quality-checked?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'Yes, every pre-owned vehicle at Jalaram Motors goes through a thorough multi-point quality inspection. We offer certified used cars with warranty and transparent pricing with no hidden charges.',
                  },
                },
                {
                  '@type': 'Question',
                  name: 'Do you offer EMI or financing options for used cars?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'Yes, we provide easy EMI and financing options for most of our pre-owned vehicles. Contact our team at any showroom or reach us online to know the latest EMI schemes available.',
                  },
                },
                {
                  '@type': 'Question',
                  name: 'What brands of used cars are available at Jalaram Motors?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'We stock a wide range of certified pre-owned cars including hatchbacks, sedans, SUVs, MUVs, and luxury cars from brands like Maruti, Hyundai, Honda, Toyota, Tata, Mahindra, and more — all available across Gujarat.',
                  },
                },
                {
                  '@type': 'Question',
                  name: 'How do I sell my car to Jalaram Motors?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'You can contact us at any of our Gujarat showrooms to get a free valuation for your used car. We offer competitive prices and a hassle-free process to purchase your pre-owned vehicle.',
                  },
                },
              ],
            }),
          }}
        />
      </section>

      {/* Footer */}
      <Footer selectedDealerId={null} />
    </div>
  );
}
