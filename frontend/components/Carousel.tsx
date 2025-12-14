'use client';

import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

interface CarouselImage {
  id: string;
  image_url: string;
  link_url: string | null;
  alt_text: string | null;
}

interface Settings {
  carousel_enabled: boolean;
  carousel_delay_seconds: number;
}

export default function Carousel() {
  const [images, setImages] = useState<CarouselImage[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchCarouselData();
  }, []);

  useEffect(() => {
    if (!settings?.carousel_enabled || images.length === 0 || isPaused) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      return;
    }

    // Auto-rotate carousel
    intervalRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, settings.carousel_delay_seconds * 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [images.length, settings, isPaused, currentIndex]);

  const fetchCarouselData = async () => {
    try {
      // Fetch settings and carousel images
      const [settingsRes, imagesRes] = await Promise.all([
        axios.get('http://localhost:3001/api/settings'),
        axios.get('http://localhost:3001/api/settings/carousel?activeOnly=true'),
      ]);

      setSettings(settingsRes.data.data);
      setImages(imagesRes.data.data || []);
    } catch (error) {
      console.error('Failed to fetch carousel data:', error);
    }
  };

  const handleDotClick = (index: number) => {
    setCurrentIndex(index);
  };

  const handleMouseDown = () => {
    setIsPaused(true);
  };

  const handleMouseUp = () => {
    setIsPaused(false);
  };

  const handleImageClick = (image: CarouselImage) => {
    if (image.link_url) {
      window.open(image.link_url, '_blank');
    }
  };

  // Don't render if carousel is disabled or no images
  if (!settings?.carousel_enabled || images.length === 0) {
    return null;
  }

  const currentImage = images[currentIndex];

  return (
    <div className="relative w-full bg-gray-900" style={{ height: '35vh' }}>
      {/* Carousel Images */}
      <div
        className="relative w-full h-full overflow-hidden cursor-pointer"
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={() => handleImageClick(currentImage)}
      >
        {images.map((image, index) => (
          <div
            key={image.id}
            className={`absolute inset-0 flex items-center justify-center transition-opacity duration-500 ${
              index === currentIndex ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src={`http://localhost:3001${image.image_url}`}
              alt={image.alt_text || `Slide ${index + 1}`}
              className="h-full w-auto max-w-none"
              style={{
                objectFit: 'contain',
                maxHeight: '100%',
              }}
            />
          </div>
        ))}

        {/* Pause Indicator */}
        {isPaused && (
          <div className="absolute top-4 right-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm">
            Paused
          </div>
        )}
      </div>

      {/* Dots Navigation */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center items-center gap-2 z-10">
        {images.map((_, index) => (
          <button
            key={index}
            onClick={(e) => {
              e.stopPropagation();
              handleDotClick(index);
            }}
            className={`transition-all duration-300 rounded-full ${
              index === currentIndex
                ? 'w-8 h-3 bg-white'
                : 'w-3 h-3 bg-white bg-opacity-50 hover:bg-opacity-75'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Image Counter */}
      <div className="absolute top-4 left-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm">
        {currentIndex + 1} / {images.length}
      </div>
    </div>
  );
}

