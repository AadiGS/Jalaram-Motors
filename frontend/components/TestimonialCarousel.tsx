'use client';

import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { getApiUrl, getBaseUrl } from '@/lib/api';
import { ChevronLeft, ChevronRight, Quote, UserCircle2 } from 'lucide-react';
import Image from 'next/image';

interface Testimonial {
  id: string;
  customer_name: string;
  testimonial_text: string;
  customer_image_url?: string;
  display_order: number;
  active: boolean;
}

interface Settings {
  enable_testimonials: boolean;
  testimonial_delay_seconds: number;
}

export default function TestimonialCarousel() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchSettings();
    fetchTestimonials();
  }, []);

  // Preload all testimonial images
  useEffect(() => {
    if (testimonials.length === 0) return;

    const imageUrls = testimonials
      .filter(t => t.customer_image_url)
      .map(t => `${getBaseUrl()}${t.customer_image_url}`);

    if (imageUrls.length === 0) {
      setImagesLoaded(true);
      return;
    }

    let loadedCount = 0;
    const totalImages = imageUrls.length;

    imageUrls.forEach(url => {
      const img = new window.Image();
      img.onload = () => {
        loadedCount++;
        if (loadedCount === totalImages) {
          setImagesLoaded(true);
        }
      };
      img.onerror = () => {
        loadedCount++;
        if (loadedCount === totalImages) {
          setImagesLoaded(true);
        }
      };
      img.src = url;
    });
  }, [testimonials]);

  useEffect(() => {
    // Clear any existing interval first
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    // Don't set interval if conditions aren't met
    if (!settings?.enable_testimonials || testimonials.length === 0 || isPaused) {
      return;
    }

    // Get the delay in seconds, default to 5 if not set
    const delaySeconds = settings?.testimonial_delay_seconds || 5;

    // Auto-scroll to next testimonial
    intervalRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, delaySeconds * 1000);

    // Cleanup on unmount or when dependencies change
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [testimonials.length, settings?.enable_testimonials, settings?.testimonial_delay_seconds, isPaused]);

  const fetchSettings = async () => {
    try {
      const response = await axios.get(`${getApiUrl()}/settings`);
      setSettings(response.data.data);
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    }
  };

  const fetchTestimonials = async () => {
    try {
      const response = await axios.get(`${getApiUrl()}/testimonials`);
      setTestimonials(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch testimonials:', error);
    }
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const goToIndex = (index: number) => {
    setCurrentIndex(index);
  };

  // Don't render if feature is disabled or no testimonials
  // Wait for settings to load before deciding
  if (!settings) {
    return null; // Still loading
  }
  
  if (!settings.enable_testimonials || testimonials.length === 0) {
    return null;
  }

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 py-12 px-4 sm:px-6 lg:px-8">
      {/* Hidden preload container - ensures all images are cached */}
      <div className="hidden">
        {testimonials.map((testimonial) => (
          testimonial.customer_image_url && (
            <img
              key={testimonial.id}
              src={`${getBaseUrl()}${testimonial.customer_image_url}`}
              alt=""
              loading="eager"
            />
          )
        ))}
      </div>

      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-900 mb-8">
          What Our Customers Say
        </h2>

        <div
          className="relative bg-white rounded-lg shadow-xl p-5 sm:p-8 md:p-12 overflow-hidden"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Quote Icon */}
          <div className="absolute top-0 left-0 transform -translate-x-4 -translate-y-4">
            <Quote className="h-16 w-16 text-blue-500 opacity-20" />
          </div>

          {/*
            All testimonials are stacked in the same CSS grid cell.
            The container height is always set by the tallest testimonial,
            so there is no layout shift when switching between slides.
          */}
          <div className="grid">
            {testimonials.map((testimonial, index) => (
              <div
                key={testimonial.id}
                className={`col-start-1 row-start-1 transition-opacity duration-500 ease-in-out ${
                  index === currentIndex
                    ? 'opacity-100'
                    : 'opacity-0 pointer-events-none select-none'
                }`}
              >
                <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8">
                  {/* Customer Image */}
                  {testimonial.customer_image_url ? (
                    <div className="flex-shrink-0">
                      <img
                        src={`${getBaseUrl()}${testimonial.customer_image_url}`}
                        alt={testimonial.customer_name}
                        className="h-20 w-20 sm:h-24 sm:w-24 rounded-full object-cover border-4 border-blue-100 shadow-lg"
                        loading="eager"
                      />
                    </div>
                  ) : (
                    <div className="flex-shrink-0 h-20 w-20 sm:h-24 sm:w-24 rounded-full bg-blue-50 border-4 border-blue-100 shadow-lg flex items-center justify-center">
                      <UserCircle2 className="h-12 w-12 sm:h-14 sm:w-14 text-blue-300" />
                    </div>
                  )}

                  {/* Testimonial Content */}
                  <div className="flex-1 text-center md:text-left">
                    <p className="text-base sm:text-lg md:text-xl text-gray-700 italic mb-4 leading-relaxed">
                      &ldquo;{testimonial.testimonial_text}&rdquo;
                    </p>
                    <p className="font-semibold text-gray-900 text-lg">
                      {testimonial.customer_name}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Navigation Arrows */}
          {testimonials.length > 1 && (
            <>
              <button
                onClick={goToPrevious}
                className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-white shadow-lg hover:bg-gray-100 transition-colors"
                aria-label="Previous testimonial"
              >
                <ChevronLeft className="h-6 w-6 text-gray-600" />
              </button>
              <button
                onClick={goToNext}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-white shadow-lg hover:bg-gray-100 transition-colors"
                aria-label="Next testimonial"
              >
                <ChevronRight className="h-6 w-6 text-gray-600" />
              </button>
            </>
          )}

          {/* Dots Indicator */}
          {testimonials.length > 1 && (
            <div className="flex justify-center space-x-2 mt-8">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToIndex(index)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    index === currentIndex
                      ? 'w-8 bg-blue-600'
                      : 'w-2 bg-gray-300 hover:bg-gray-400'
                  }`}
                  aria-label={`Go to testimonial ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Counter */}
        {testimonials.length > 1 && (
          <p className="text-center mt-4 text-sm text-gray-500">
            {currentIndex + 1} of {testimonials.length}
          </p>
        )}
      </div>
    </div>
  );
}

