'use client';

import { useEffect } from 'react';
import { getBaseUrl } from '@/lib/api';
import { getSiteSettings, prefetchWatermarkSettings } from '@/lib/settingsCache';
import ErrorBoundary from './ErrorBoundary';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  // Warm the cache immediately so components that need settings don't wait
  useEffect(() => {
    prefetchWatermarkSettings();
  }, []);

  useEffect(() => {
    // Suppress noisy React hydration warnings we can't control
    const originalError = console.error;
    console.error = (...args) => {
      const msg = args[0]?.toString() || '';
      if (msg.includes('removeChild') || msg.includes('Cannot read properties of null')) return;
      originalError.apply(console, args);
    };
    return () => { console.error = originalError; };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function applySettings() {
      // getSiteSettings() returns from cache on repeat calls — no extra network
      // requests until the 5-minute TTL expires.
      const data = await getSiteSettings();
      if (cancelled || !data) return;

      if (data.site_name) {
        document.title = data.site_name;
      }

      if (data.company_logo_url) {
        const url = `${getBaseUrl()}${data.company_logo_url}`;

        let icon = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
        if (!icon) {
          icon = document.createElement('link');
          icon.rel = 'icon';
          document.head.appendChild(icon);
        }
        icon.href = url;

        let apple = document.querySelector<HTMLLinkElement>("link[rel='apple-touch-icon']");
        if (!apple) {
          apple = document.createElement('link');
          apple.rel = 'apple-touch-icon';
          document.head.appendChild(apple);
        }
        apple.href = url;
      }
    }

    applySettings();
    return () => { cancelled = true; };
  }, []);

  return <ErrorBoundary>{children}</ErrorBoundary>;
}
