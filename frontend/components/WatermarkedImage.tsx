'use client';

import { useEffect, useState, useRef, memo } from 'react';
import Image from 'next/image';

interface WatermarkSettings {
  enable_watermark: boolean;
  watermark_text: string;
  watermark_position_horizontal: 'left' | 'center' | 'right';
  watermark_position_vertical: 'top' | 'center' | 'bottom';
  watermark_opacity: number;
  watermark_color: string;
  watermark_font_size: number;
}

interface WatermarkedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  fill?: boolean;
  priority?: boolean;
  sizes?: string;
  style?: React.CSSProperties;
}

const WatermarkedImage = memo(function WatermarkedImage({
  src,
  alt,
  width,
  height,
  className = '',
  fill = false,
  priority = false,
  sizes,
  style,
}: WatermarkedImageProps) {
  const [watermarkSettings, setWatermarkSettings] = useState<WatermarkSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const mountedRef = useRef(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    mountedRef.current = true;

    // Fetch watermark settings from API
    const fetchWatermarkSettings = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/settings');
        const data = await response.json();
        
        if (!mountedRef.current) return;
        
        if (data.success && data.data) {
          setWatermarkSettings({
            enable_watermark: data.data.enable_watermark,
            watermark_text: data.data.watermark_text,
            watermark_position_horizontal: data.data.watermark_position_horizontal,
            watermark_position_vertical: data.data.watermark_position_vertical,
            watermark_opacity: data.data.watermark_opacity,
            watermark_color: data.data.watermark_color,
            watermark_font_size: data.data.watermark_font_size,
          });
        }
      } catch (error) {
        if (mountedRef.current) {
          console.error('Failed to fetch watermark settings:', error);
          setHasError(true);
        }
      } finally {
        if (mountedRef.current) {
          setIsLoading(false);
        }
      }
    };

    fetchWatermarkSettings();

    return () => {
      mountedRef.current = false;
    };
  }, []);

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

  // Early return for error state
  if (hasError) {
    return fill ? (
      <div className={`relative ${className}`} style={style}>
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover"
        />
      </div>
    ) : (
      <Image
        src={src}
        alt={alt}
        width={width || 0}
        height={height || 0}
        priority={priority}
        sizes={sizes}
        className="object-cover"
      />
    );
  }

  return (
    <div ref={containerRef} className={`relative ${className}`} style={style}>
      {fill ? (
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover"
        />
      ) : (
        <Image
          src={src}
          alt={alt}
          width={width || 0}
          height={height || 0}
          priority={priority}
          sizes={sizes}
          className="object-cover"
        />
      )}
      
      {!isLoading && watermarkSettings?.enable_watermark && watermarkSettings.watermark_text && containerRef.current && (
        <div style={getWatermarkPosition()}>
          {watermarkSettings.watermark_text}
        </div>
      )}
    </div>
  );
});

export default WatermarkedImage;

