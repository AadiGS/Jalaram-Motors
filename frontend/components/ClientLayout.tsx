'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import Head from 'next/head';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    // Fetch site settings for dynamic title and favicon
    const fetchSettings = async () => {
      try {
        const response = await axios.get('http://localhost:3001/api/settings');
        const settingsData = response.data.data;
        setSettings(settingsData);
        
        if (settingsData?.site_name) {
          // Update document title (customer site - no "Admin -" prefix)
          document.title = settingsData.site_name;
          
          // Update favicon if available
          if (settingsData.company_logo_url) {
            // Remove existing favicons
            const existingFavicons = document.querySelectorAll("link[rel*='icon']");
            existingFavicons.forEach(favicon => favicon.remove());
            
            // Add new favicon
            const newFavicon = document.createElement('link');
            newFavicon.rel = 'icon';
            newFavicon.type = 'image/x-icon';
            newFavicon.href = `http://localhost:3001${settingsData.company_logo_url}`;
            document.head.appendChild(newFavicon);
            
            // Add apple touch icon
            const appleFavicon = document.createElement('link');
            appleFavicon.rel = 'apple-touch-icon';
            appleFavicon.href = `http://localhost:3001${settingsData.company_logo_url}`;
            document.head.appendChild(appleFavicon);
          }
        }
      } catch (error) {
        console.error('Failed to fetch settings:', error);
      }
    };

    fetchSettings();
    
    // Refresh every 30 seconds to ensure consistency
    const interval = setInterval(fetchSettings, 30000);
    return () => clearInterval(interval);
  }, []);

  return <>{children}</>;
}

