'use client';

import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { getApiUrl, getBaseUrl } from '@/lib/api';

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

interface WatermarkSettings {
  enable_watermark: boolean;
  watermark_text: string;
  watermark_position_horizontal: 'left' | 'center' | 'right';
  watermark_position_vertical: 'top' | 'center' | 'bottom';
  watermark_opacity: number;
  watermark_color: string;
  watermark_font_size: number;
}

export default function Carousel() {
  const [images, setImages] = useState<CarouselImage[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [watermarkSettings, setWatermarkSettings] = useState<WatermarkSettings | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    let isMounted = true;
    
    const loadData = async () => {
      if (isMounted) {
        await fetchCarouselData();
      }
    };
    
    loadData();

    return () => {
      isMounted = false;
    };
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
    let isMounted = true;
    
    try {
      // Fetch settings and carousel images
      const [settingsRes, imagesRes] = await Promise.all([
        axios.get(`${getApiUrl()}/settings`),
        axios.get(`${getApiUrl()}/settings/carousel?activeOnly=true`),
      ]);

      if (!isMounted) return;

      const settingsData = settingsRes.data.data;
      setSettings(settingsData);
      setImages(imagesRes.data.data || []);
      
      // Extract watermark settings
      if (settingsData) {
        setWatermarkSettings({
          enable_watermark: settingsData.enable_watermark,
          watermark_text: settingsData.watermark_text,
          watermark_position_horizontal: settingsData.watermark_position_horizontal,
          watermark_position_vertical: settingsData.watermark_position_vertical,
          watermark_opacity: settingsData.watermark_opacity,
          watermark_color: settingsData.watermark_color,
          watermark_font_size: settingsData.watermark_font_size,
        });
      }
    } catch (error) {
      if (isMounted) {
        console.error('Failed to fetch carousel data:', error);
      }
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

  const getWatermarkPosition = () => {
    if (!watermarkSettings) return {};

    const positions: React.CSSProperties = {
      position: 'absolute',
      pointerEvents: 'none',
      color: watermarkSettings.watermark_color,
      opacity: watermarkSettings.watermark_opacity / 100,
      fontSize: `${watermarkSettings.watermark_font_size}px`,
      fontWeight: 'bold',
      textShadow: '1px 1px 2px rgba(0,0,0,0.5), -1px -1px 2px rgba(0,0,0,0.5)',
      padding: '0.5rem',
      zIndex: 10,
    };

    // Horizontal positioning
    if (watermarkSettings.watermark_position_horizontal === 'left') {
      positions.left = '0';
    } else if (watermarkSettings.watermark_position_horizontal === 'right') {
      positions.right = '0';
    } else {
      positions.left = '50%';
      positions.transform = 'translateX(-50%)';
    }

    // Vertical positioning
    if (watermarkSettings.watermark_position_vertical === 'top') {
      positions.top = '0';
    } else if (watermarkSettings.watermark_position_vertical === 'bottom') {
      positions.bottom = '0';
    } else {
      positions.top = '50%';
      if (watermarkSettings.watermark_position_horizontal === 'center') {
        positions.transform = 'translate(-50%, -50%)';
      } else {
        positions.transform = 'translateY(-50%)';
      }
    }

    return positions;
  };

  return (
    <div className="relative w-full bg-white" style={{ height: '35vh' }}>
      {/* Carousel Images */}
      <div
        className="relative w-full h-full overflow-hidden cursor-pointer bg-white"
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={() => handleImageClick(currentImage)}
      >
        {images.map((image, index) => (
          <div
            key={image.id}
            className={`absolute inset-0 flex items-center justify-center bg-white transition-opacity duration-500 ${
              index === currentIndex ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="relative h-full flex items-center justify-center">
              <img
                src={`${getBaseUrl()}${image.image_url}`}
                alt={image.alt_text || `Slide ${index + 1}`}
                className="h-full w-auto max-w-full object-contain"
                style={{
                  height: '100%',
                  width: 'auto',
                }}
              />
              {/* Watermark Overlay */}
              {watermarkSettings?.enable_watermark && watermarkSettings.watermark_text && (
                <div style={getWatermarkPosition()}>
                  {watermarkSettings.watermark_text}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Pause Indicator */}
        {isPaused && (
          <div className="absolute top-4 right-4 bg-gray-800 bg-opacity-75 text-white px-3 py-1 rounded text-sm shadow-lg">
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
            className={`transition-all duration-300 rounded-full border-2 ${
              index === currentIndex
                ? 'w-8 h-3 bg-blue-600 border-blue-600'
                : 'w-3 h-3 bg-white border-gray-400 hover:border-blue-500'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Image Counter */}
      <div className="absolute top-4 left-4 bg-gray-800 bg-opacity-75 text-white px-3 py-1 rounded text-sm shadow-lg">
        {currentIndex + 1} / {images.length}
      </div>
    </div>
  );
}

