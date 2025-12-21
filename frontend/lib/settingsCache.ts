// Global settings cache to avoid multiple API calls
import { getApiUrl } from './api';

interface WatermarkSettings {
  enable_watermark: boolean;
  watermark_text: string;
  watermark_position_horizontal: 'left' | 'center' | 'right';
  watermark_position_vertical: 'top' | 'center' | 'bottom';
  watermark_opacity: number;
  watermark_color: string;
  watermark_font_size: number;
}

interface SettingsCache {
  data: WatermarkSettings | null;
  timestamp: number;
  loading: boolean;
  promise: Promise<WatermarkSettings | null> | null;
}

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
const STORAGE_KEY = 'watermark_settings_cache';

let cache: SettingsCache = {
  data: null,
  timestamp: 0,
  loading: false,
  promise: null,
};

// Initialize from localStorage if available
if (typeof window !== 'undefined') {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Date.now() - parsed.timestamp < CACHE_DURATION) {
        cache.data = parsed.data;
        cache.timestamp = parsed.timestamp;
      }
    }
  } catch (e) {
    // Ignore localStorage errors
  }
}

export async function getWatermarkSettings(): Promise<WatermarkSettings | null> {  
  // Return cached data if fresh
  if (cache.data && Date.now() - cache.timestamp < CACHE_DURATION) {    return cache.data;
  }

  // If already loading, return the existing promise
  if (cache.loading && cache.promise) {    return cache.promise;
  }

  // Start new fetch
  cache.loading = true;
  cache.promise = fetchWatermarkSettings();

  try {
    const data = await cache.promise;    cache.data = data;
    cache.timestamp = Date.now();
    cache.loading = false;

    // Store in localStorage
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          data: cache.data,
          timestamp: cache.timestamp,
        }));
      } catch (e) {
        // Ignore localStorage errors
      }
    }

    return data;
  } catch (error) {
    cache.loading = false;
    cache.promise = null;
    throw error;
  }
}

async function fetchWatermarkSettings(): Promise<WatermarkSettings | null> {
  try {
    const response = await fetch(`${getApiUrl()}/settings`, {
      cache: 'no-store', // Prevent Next.js caching
    });
    const result = await response.json();

    if (result.success && result.data) {
      return {
        enable_watermark: result.data.enable_watermark,
        watermark_text: result.data.watermark_text,
        watermark_position_horizontal: result.data.watermark_position_horizontal,
        watermark_position_vertical: result.data.watermark_position_vertical,
        watermark_opacity: result.data.watermark_opacity,
        watermark_color: result.data.watermark_color,
        watermark_font_size: result.data.watermark_font_size,
      };
    }
    return null;
  } catch (error) {
    console.error('Failed to fetch watermark settings:', error);
    return null;
  }
}

// Function to clear cache (useful for testing or when settings change)
export function clearWatermarkCache() {
  cache.data = null;
  cache.timestamp = 0;
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      // Ignore
    }
  }
}

// Prefetch settings on page load
export function prefetchWatermarkSettings() {
  if (typeof window !== 'undefined') {
    getWatermarkSettings().catch(() => {
      // Ignore errors in prefetch
    });
  }
}

