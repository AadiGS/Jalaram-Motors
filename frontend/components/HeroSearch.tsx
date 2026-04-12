'use client';

import { useState, useEffect } from 'react';
import { Search, Car, IndianRupee } from 'lucide-react';
import axios from 'axios';
import { getApiUrl, getBaseUrl } from '@/lib/api';

interface CarouselImage {
  id: string;
  image_url: string;
  link_url: string | null;
  alt_text: string | null;
}

interface PriceRange {
  label: string;
  value: number;
}

export default function HeroSearch() {
  const [filters, setFilters] = useState({
    searchQuery: '',
    maxPrice: '',
  });
  const [carouselImages, setCarouselImages] = useState<CarouselImage[]>([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [carouselEnabled, setCarouselEnabled] = useState(false);
  const [priceRanges, setPriceRanges] = useState<PriceRange[]>([]);

  // Read URL params on mount to show selected values
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const searchParam = params.get('search');
      const maxPriceParam = params.get('max_price');
      
      setFilters({
        searchQuery: searchParam || '',
        maxPrice: maxPriceParam || '',
      });
    }
  }, []);

  useEffect(() => {
    const fetchCarouselData = async () => {
      try {
        const [settingsRes, imagesRes] = await Promise.all([
          axios.get(`${getApiUrl()}/settings`),
          axios.get(`${getApiUrl()}/settings/carousel?activeOnly=true`),
        ]);

        const settings = settingsRes.data.data;
        const images = imagesRes.data.data || [];

        if (settings?.carousel_enabled && images.length > 0) {
          setCarouselEnabled(true);
          setCarouselImages(images);
        }
        
        // Parse price ranges from settings
        if (settings?.price_ranges) {
          try {
            const ranges = typeof settings.price_ranges === 'string' 
              ? JSON.parse(settings.price_ranges) 
              : settings.price_ranges;
            setPriceRanges(ranges || []);
          } catch (e) {
            console.error('Failed to parse price ranges:', e);
          }
        }
      } catch (error) {
        console.error('Failed to fetch carousel data:', error);
      }
    };

    fetchCarouselData();
  }, []);

  // Auto-rotate background images
  useEffect(() => {
    if (!carouselEnabled || carouselImages.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % carouselImages.length);
    }, 5000); // Rotate every 5 seconds

    return () => clearInterval(interval);
  }, [carouselEnabled, carouselImages.length]);

  const handleSearch = () => {
    // Build fresh query params (don't keep old params)
    const params = new URLSearchParams();
    
    // Add new search params only if they have values
    if (filters.searchQuery && filters.searchQuery.trim()) {
      params.set('search', filters.searchQuery.trim());
    }
    if (filters.maxPrice) {
      params.set('max_price', filters.maxPrice);
    }
    
    // Navigate to homepage with params (or just homepage if no params)
    const newUrl = params.toString() ? `/?${params.toString()}` : '/';
    window.location.href = newUrl;
  };

  return (
    <div className="relative bg-white text-primary">
      {/* Hero band — 50vh on desktop, auto height on mobile so content never clips */}
      <div className="relative overflow-hidden lg:h-[50vh] lg:min-h-[420px]">
        {/* Background */}
        <div className="absolute inset-0 z-0 bg-white">
          {carouselEnabled && carouselImages.length > 0 ? (
            carouselImages.map((image, index) => (
              <div
                key={image.id}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out flex justify-center items-center ${
                  index === currentImageIndex ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <img
                  src={`${getBaseUrl()}${image.image_url}`}
                  alt={image.alt_text || 'Background'}
                  className="h-full w-auto object-contain opacity-30"
                />
              </div>
            ))
          ) : (
            <div className="absolute inset-0">
              <img
                src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=2800&auto=format&fit=crop"
                alt="Luxury Car Background"
                className="w-full h-full object-cover opacity-30"
              />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent" />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
          <div className="max-w-3xl">
            {/* Heading — smaller on mobile */}
            <h1 className="text-2xl sm:text-3xl lg:text-5xl font-bold tracking-tight mb-2 sm:mb-3 font-heading text-slate-900">
              Buy Quality <span className="text-orange-600">Used Cars in Gujarat</span>
            </h1>
            {/* Sub-text — hidden on mobile to save space */}
            <p className="hidden sm:block text-sm sm:text-base md:text-lg text-gray-600 mb-4 sm:mb-6 max-w-2xl">
              Explore certified pre-owned vehicles across Gujarat.
              Verified quality, best prices, and hassle-free ownership experience.
            </p>

            {/* Search Widget */}
            <div className="bg-white/95 backdrop-blur-md p-3 sm:p-5 rounded-xl border border-gray-200 shadow-2xl mt-3 sm:mt-0">
              {/* Mobile: 2-col row (search + budget) + full-width button */}
              {/* Desktop: 4-col row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 items-end">

                {/* Search input */}
                <div className="relative col-span-1 md:col-span-2 group">
                  <label className="hidden sm:block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider ml-1">Search Car</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-2 sm:pl-3 flex items-center pointer-events-none">
                      <Car className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400 group-focus-within:text-orange-600 transition-colors" />
                    </div>
                    <input
                      type="text"
                      placeholder="Swift, City, Creta…"
                      className="block w-full pl-7 sm:pl-10 pr-2 sm:pr-3 h-10 sm:h-12 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm sm:text-base font-medium transition"
                      value={filters.searchQuery}
                      onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    />
                  </div>
                </div>

                {/* Budget dropdown */}
                <div className="relative col-span-1 group">
                  <label className="hidden sm:block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider ml-1">Budget</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-2 sm:pl-3 flex items-center pointer-events-none">
                      <IndianRupee className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400 group-focus-within:text-orange-600 transition-colors" />
                    </div>
                    <select
                      className="block w-full pl-7 sm:pl-10 pr-2 sm:pr-3 h-10 sm:h-12 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm sm:text-base font-medium appearance-none"
                      value={filters.maxPrice}
                      onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                    >
                      <option value="">Any Price</option>
                      {priceRanges.map((range, index) => (
                        <option key={index} value={range.value}>{range.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Search button */}
                <div className="col-span-2 sm:col-span-1">
                  <label className="hidden sm:block text-xs font-semibold text-transparent mb-1 select-none">Action</label>
                  <button
                    onClick={handleSearch}
                    className="w-full h-10 sm:h-12 flex items-center justify-center px-4 sm:px-6 border border-transparent text-sm sm:text-base font-extrabold rounded-lg text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-all shadow-md hover:shadow-lg uppercase tracking-wider"
                  >
                    <Search className="h-4 w-4 sm:h-5 sm:w-5 mr-1.5 sm:mr-2 stroke-[3]" />
                    Search
                  </button>
                </div>
              </div>

              {/* Quick Tags — hidden on mobile */}
              <div className="hidden sm:flex mt-4 flex-wrap gap-2 text-sm text-gray-600 font-medium items-center">
                <span className="text-xs uppercase tracking-wide text-gray-400 mr-2">Trending:</span>
                {['SUVs', 'Sedans', 'Luxury', 'Under 5 Lakh'].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => {
                      setFilters({ ...filters, searchQuery: tag });
                      const params = new URLSearchParams();
                      params.set('search', tag);
                      window.location.href = `/?${params.toString()}`;
                    }}
                    className="px-3 py-1 rounded-full bg-gray-100 hover:bg-orange-600 hover:text-white transition-colors text-xs border border-gray-200 cursor-pointer"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Trust Indicators Strip — compact single row on mobile, full on desktop */}
      <div className="bg-gray-50/90 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-5">
          <div className="flex items-center justify-around gap-2 sm:grid sm:grid-cols-3 sm:gap-6">
            <div className="flex flex-col sm:flex-row items-center sm:space-x-3 text-center sm:text-left min-w-0">
              <div className="p-1.5 sm:p-2 bg-accent/10 rounded-full flex-shrink-0 mb-1 sm:mb-0">
                <svg className="w-4 h-4 sm:w-6 sm:h-6 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <div>
                <p className="font-semibold text-primary text-xs sm:text-sm leading-tight">150+ Point Check</p>
                <p className="hidden sm:block text-xs text-gray-500">Certified Quality Assurance</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-center sm:space-x-3 text-center sm:text-left min-w-0">
              <div className="p-1.5 sm:p-2 bg-accent/10 rounded-full flex-shrink-0 mb-1 sm:mb-0">
                <svg className="w-4 h-4 sm:w-6 sm:h-6 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <div>
                <p className="font-semibold text-primary text-xs sm:text-sm leading-tight">Instant Financing</p>
                <p className="hidden sm:block text-xs text-gray-500">Approval in 30 minutes</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-center sm:space-x-3 text-center sm:text-left min-w-0">
              <div className="p-1.5 sm:p-2 bg-accent/10 rounded-full flex-shrink-0 mb-1 sm:mb-0">
                <svg className="w-4 h-4 sm:w-6 sm:h-6 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
              </div>
              <div>
                <p className="font-semibold text-primary text-xs sm:text-sm leading-tight">Home Test Drive</p>
                <p className="hidden sm:block text-xs text-gray-500">We bring the car to you</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
