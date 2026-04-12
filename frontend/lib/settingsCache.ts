/**
 * Client-side settings cache.
 *
 * Stores the full /api/settings response in memory + localStorage so the
 * browser never re-fetches data it already has within the TTL window.
 * Concurrent callers share a single in-flight promise to avoid duplicate
 * requests on first load.
 */
import { getApiUrl } from './api';

// ─── Types ─────────────────────────────────────────────────────────��──────────

export interface WatermarkSettings {
  enable_watermark: boolean;
  watermark_text: string;
  watermark_position_horizontal: 'left' | 'center' | 'right';
  watermark_position_vertical: 'top' | 'center' | 'bottom';
  watermark_opacity: number;
  watermark_color: string;
  watermark_font_size: number;
}

export interface SiteSettings extends WatermarkSettings {
  site_name: string;
  company_logo_url: string | null;
  carousel_enabled: boolean;
  carousel_delay_seconds: number;
  copyright_text: string;
  site_provider_name: string | null;
  site_provider_logo_url: string | null;
  site_provider_contact: { phone?: string; email?: string; website?: string } | null;
  default_dealer_id: string | null;
  products_per_page: number;
  enable_product_likes: boolean;
  enable_testimonials: boolean;
  testimonial_delay_seconds: number;
  enable_welcome_popup: boolean;
  welcome_popup_image_url: string | null;
  enable_enquiry: boolean;
  price_ranges: string;
}

// ─── Cache store ──────────────────────────────────────────────────────────────

const TTL_MS = 5 * 60 * 1000; // 5 minutes — matches backend cache TTL
const STORAGE_KEY = 'jalaram_settings_cache_v2';

interface CacheStore<T> {
  data: T | null;
  timestamp: number;
  promise: Promise<T | null> | null;
}

const settingsStore: CacheStore<SiteSettings> = {
  data: null,
  timestamp: 0,
  promise: null,
};

// Hydrate from localStorage on first module load (browser only)
if (typeof window !== 'undefined') {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Date.now() - parsed.timestamp < TTL_MS) {
        settingsStore.data = parsed.data;
        settingsStore.timestamp = parsed.timestamp;
      }
    }
  } catch {
    // Ignore malformed storage
  }
}

// ─── Core fetch ───────────────────────────────────────────────────────────────

async function fetchFromApi(): Promise<SiteSettings | null> {
  try {
    const res = await fetch(`${getApiUrl()}/settings`);
    const json = await res.json();
    return json?.data ?? null;
  } catch {
    return null;
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

/** Returns cached settings, fetching once if the cache is stale. */
export async function getSiteSettings(): Promise<SiteSettings | null> {
  const now = Date.now();

  // Fresh cache hit
  if (settingsStore.data && now - settingsStore.timestamp < TTL_MS) {
    return settingsStore.data;
  }

  // Deduplicate concurrent callers — all share the same promise
  if (settingsStore.promise) return settingsStore.promise;

  settingsStore.promise = fetchFromApi().then((data) => {
    settingsStore.data = data;
    settingsStore.timestamp = Date.now();
    settingsStore.promise = null;

    if (data && typeof window !== 'undefined') {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ data, timestamp: settingsStore.timestamp }),
        );
      } catch {
        // Ignore quota errors
      }
    }
    return data;
  });

  return settingsStore.promise;
}

/** Fire-and-forget prefetch — call early to warm the cache. */
export function prefetchWatermarkSettings() {
  if (typeof window !== 'undefined') {
    getSiteSettings().catch(() => {});
  }
}

/** Returns only the watermark subset (backwards-compatible). */
export async function getWatermarkSettings(): Promise<WatermarkSettings | null> {
  const settings = await getSiteSettings();
  if (!settings) return null;
  return {
    enable_watermark: settings.enable_watermark,
    watermark_text: settings.watermark_text,
    watermark_position_horizontal: settings.watermark_position_horizontal,
    watermark_position_vertical: settings.watermark_position_vertical,
    watermark_opacity: settings.watermark_opacity,
    watermark_color: settings.watermark_color,
    watermark_font_size: settings.watermark_font_size,
  };
}

/** Force-evicts the cache (e.g. after admin updates settings). */
export function clearSettingsCache() {
  settingsStore.data = null;
  settingsStore.timestamp = 0;
  settingsStore.promise = null;
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
}

// Keep the old export name alive for any existing callers
export { clearSettingsCache as clearWatermarkCache };
