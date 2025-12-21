'use client';

import { useEffect, useState } from 'react';
import Head from 'next/head';
import axios from 'axios';
import { getApiUrl, getBaseUrl } from '@/lib/api';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  ogImage?: string;
  canonical?: string;
}

interface Settings {
  site_name: string;
  company_logo_url?: string;
}

interface Dealer {
  id: string;
  name: string;
  city: string;
  state: string;
  active: boolean;
}

interface Showroom {
  id: string;
  name: string;
  city: string;
  state: string;
  active: boolean;
}

export default function SEOHead({ 
  title, 
  description, 
  keywords,
  ogImage,
  canonical 
}: SEOProps) {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [dealers, setDealers] = useState<Dealer[]>([]);
  const [showrooms, setShowrooms] = useState<Showroom[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [settingsRes, dealersRes, showroomsRes] = await Promise.all([
        axios.get(`${getApiUrl()}/settings`),
        axios.get(`${getApiUrl()}/dealers/public`),
        axios.get(`${getApiUrl()}/showrooms/public`),
      ]);

      setSettings(settingsRes.data.data);
      setDealers(dealersRes.data.data || []);
      setShowrooms(showroomsRes.data.data || []);
    } catch (error) {
      console.error('Failed to fetch SEO data:', error);
    }
  };

  // Generate location-based keywords
  const generateLocationKeywords = () => {
    const locations = new Set<string>();
    
    dealers.forEach(dealer => {
      if (dealer.active) {
        locations.add(dealer.city);
        locations.add(dealer.state);
      }
    });
    
    showrooms.forEach(showroom => {
      if (showroom.active) {
        locations.add(showroom.city);
        locations.add(showroom.state);
      }
    });

    const locationArray = Array.from(locations);
    const baseKeywords = [
      'second hand car dealer',
      'used car dealer',
      'pre-owned cars',
      'car reseller',
      'best car deals',
      'certified used cars',
      'affordable cars',
      'quality pre-owned vehicles',
      'trusted car dealer',
      'car showroom'
    ];

    const locationKeywords: string[] = [];
    locationArray.forEach(location => {
      baseKeywords.forEach(keyword => {
        locationKeywords.push(`${keyword} ${location}`);
        locationKeywords.push(`${keyword} in ${location}`);
      });
    });

    return locationKeywords.join(', ');
  };

  const siteName = settings?.site_name || 'Car Dealer';
  const siteTitle = title || `${siteName} - Best Second Hand Cars & Pre-Owned Vehicles`;
  const siteDescription = description || 
    `Find the best deals on second hand cars at ${siteName}. Trusted car dealer offering quality pre-owned vehicles in ${dealers.map(d => d.city).join(', ')}. Certified cars, best prices, and excellent customer service.`;
  
  const siteKeywords = keywords || generateLocationKeywords();
  const logoUrl = settings?.company_logo_url 
    ? `${getBaseUrl()}${settings.company_logo_url}` 
    : '';

  // Generate structured data for local business
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    "name": siteName,
    "image": logoUrl,
    "description": siteDescription,
    "areaServed": dealers.map(dealer => ({
      "@type": "City",
      "name": dealer.city,
      "containedIn": {
        "@type": "State",
        "name": dealer.state
      }
    })),
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Used Cars",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Car",
            "name": "Pre-owned Vehicles"
          }
        }
      ]
    }
  };

  if (!settings) return null;

  return (
    <>
      <Head>
        <title>{siteTitle}</title>
        <meta name="description" content={siteDescription} />
        <meta name="keywords" content={siteKeywords} />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={siteTitle} />
        <meta property="og:description" content={siteDescription} />
        {ogImage && <meta property="og:image" content={ogImage} />}
        {logoUrl && !ogImage && <meta property="og:image" content={logoUrl} />}
        <meta property="og:locale" content="en_IN" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={siteTitle} />
        <meta name="twitter:description" content={siteDescription} />
        {(ogImage || logoUrl) && <meta name="twitter:image" content={ogImage || logoUrl} />}
        
        {/* Additional SEO */}
        <meta name="robots" content="index, follow" />
        <meta name="language" content="English" />
        <meta name="author" content={siteName} />
        <meta name="geo.region" content="IN-GJ" />
        <meta name="geo.placename" content="Gujarat" />
        
        {canonical && <link rel="canonical" href={canonical} />}
        
        {/* Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </Head>
    </>
  );
}

