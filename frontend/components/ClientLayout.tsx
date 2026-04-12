'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { getApiUrl, getBaseUrl } from '@/lib/api';
import Head from 'next/head';
import ErrorBoundary from './ErrorBoundary';
import { prefetchWatermarkSettings } from '@/lib/settingsCache';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    // Prefetch watermark settings immediately for fast component rendering
    prefetchWatermarkSettings();
  }, []);

  useEffect(() => {
    // Suppress removeChild errors globally
    const originalError = console.error;
    console.error = (...args) => {
      const errorString = args[0]?.toString() || '';
      if (
        errorString.includes('removeChild') || 
        errorString.includes('Cannot read properties of null')
      ) {
        return; // Suppress this specific error
      }
      originalError.apply(console, args);
    };

    return () => {
      console.error = originalError;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    // Fetch site settings for dynamic title
    const fetchSettings = async () => {
      try {
        const response = await axios.get(`${getApiUrl()}/settings`);
        const settingsData = response.data.data;
        
        if (!isMounted) return;
        
        setSettings(settingsData);
        
        if (settingsData?.site_name && typeof document !== 'undefined') {
          // Update document title (customer site - no "Admin -" prefix)
          document.title = settingsData.site_name;
        }

        // Update favicon dynamically from company logo
        if (settingsData?.company_logo_url && typeof document !== 'undefined') {
          const faviconUrl = `${getBaseUrl()}${settingsData.company_logo_url}`;
          // Update or create the favicon link tag
          let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
          if (!link) {
            link = document.createElement('link');
            link.rel = 'icon';
            document.head.appendChild(link);
          }
          link.href = faviconUrl;
          // Also update apple-touch-icon if present
          let appleLink = document.querySelector<HTMLLinkElement>("link[rel='apple-touch-icon']");
          if (!appleLink) {
            appleLink = document.createElement('link');
            appleLink.rel = 'apple-touch-icon';
            document.head.appendChild(appleLink);
          }
          appleLink.href = faviconUrl;
        }
      } catch (error) {
        if (isMounted) {
          console.error('Failed to fetch settings:', error);
        }
      }
    };

    fetchSettings();
    
    // Refresh every 30 seconds to ensure consistency
    const interval = setInterval(() => {
      if (isMounted) {
        fetchSettings();
      }
    }, 30000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return <ErrorBoundary>{children}</ErrorBoundary>;
}

