'use client';

import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { getApiUrl, getBaseUrl } from '@/lib/api';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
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
          console.log('All testimonial images preloaded');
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
    console.log('TestimonialCarousel - Setting interval with delay:', delaySeconds, 'seconds');

    // Auto-scroll to next testimonial with smooth transition
    intervalRef.current = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % testimonials.length);
        setIsTransitioning(false);
      }, 300); // Half of CSS transition time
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
      console.log('TestimonialCarousel - Settings fetched:', response.data.data);
      setSettings(response.data.data);
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    }
  };

  const fetchTestimonials = async () => {
    try {
      const response = await axios.get(`${getApiUrl()}/testimonials`);
      console.log('TestimonialCarousel - Testimonials fetched:', response.data.data);
      setTestimonials(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch testimonials:', error);
    }
  };

  const goToNext = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
      setIsTransitioning(false);
    }, 300);
  };

  const goToPrevious = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
      setIsTransitioning(false);
    }, 300);
  };

  const goToIndex = (index: number) => {
    if (index === currentIndex) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentIndex(index);
      setIsTransitioning(false);
    }, 300);
  };

  // Don't render if feature is disabled or no testimonials
  // Wait for settings to load before deciding
  if (!settings) {
    return null; // Still loading
  }
  
  if (!settings.enable_testimonials || testimonials.length === 0) {
    console.log('TestimonialCarousel - Not rendering. Enabled:', settings.enable_testimonials, 'Count:', testimonials.length);
    return null;
  }

  const currentTestimonial = testimonials[currentIndex];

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
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">
          What Our Customers Say
        </h2>

        <div
          className="relative bg-white rounded-lg shadow-xl p-8 md:p-12 overflow-hidden"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Quote Icon */}
          <div className="absolute top-0 left-0 transform -translate-x-4 -translate-y-4">
            <Quote className="h-16 w-16 text-blue-500 opacity-20" />
          </div>

          <div 
            className={`flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8 transition-opacity duration-600 ease-in-out ${
              isTransitioning ? 'opacity-0' : 'opacity-100'
            }`}
          >
            {/* Customer Image - Preloaded */}
            {currentTestimonial.customer_image_url && (
              <div className="flex-shrink-0">
                <div className="relative h-24 w-24">
                  <img
                    src={`${getBaseUrl()}${currentTestimonial.customer_image_url}`}
                    alt={currentTestimonial.customer_name}
                    className="h-24 w-24 rounded-full object-cover border-4 border-blue-100 shadow-lg"
                    loading="eager"
                    style={{ 
                      imageRendering: 'crisp-edges',
                      willChange: 'auto'
                    }}
                  />
                </div>
              </div>
            )}

            {/* Testimonial Content */}
            <div className="flex-1 text-center md:text-left">
              <p className="text-lg md:text-xl text-gray-700 italic mb-4 leading-relaxed">
                "{currentTestimonial.testimonial_text}"
              </p>
              <div className="flex flex-col items-center md:items-start">
                <p className="font-semibold text-gray-900 text-lg">
                  {currentTestimonial.customer_name}
                </p>
              </div>
            </div>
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

