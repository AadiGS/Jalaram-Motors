'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { getApiUrl, getBaseUrl } from '@/lib/api';

interface StructuredDataProps {
  type?: 'organization' | 'product' | 'website';
  data?: any;
}

export default function StructuredData({ type = 'organization', data }: StructuredDataProps) {
  const [settings, setSettings] = useState<any>(null);
  const [dealers, setDealers] = useState<any[]>([]);
  const [showrooms, setShowrooms] = useState<any[]>([]);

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
      console.error('Failed to fetch structured data:', error);
    }
  };

  if (!settings) return null;

  const generateOrganizationSchema = () => {
    const locations = showrooms.filter(s => s.active).map(showroom => ({
      "@type": "AutoDealer",
      "name": showroom.name,
      "address": {
        "@type": "PostalAddress",
        "streetAddress": showroom.address,
        "addressLocality": showroom.city,
        "addressRegion": showroom.state,
        "addressCountry": "IN"
      },
      "telephone": showroom.phone,
      "email": showroom.email,
    }));

    return {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": "http://localhost:3002",
      "name": settings.site_name,
      "url": "http://localhost:3002",
      "logo": settings.company_logo_url 
        ? `${getBaseUrl()}${settings.company_logo_url}` 
        : undefined,
      "description": `Trusted car dealer offering best second hand cars in Gujarat. Quality pre-owned vehicles at affordable prices.`,
      "sameAs": [],
      "contactPoint": dealers.filter((d: any) => d.active).map((dealer: any) => ({
        "@type": "ContactPoint",
        "telephone": dealer.contact_phone,
        "email": dealer.contact_email,
        "contactType": "customer service",
        "areaServed": "IN-GJ",
        "availableLanguage": ["English", "Hindi", "Gujarati"]
      })),
      "location": locations,
      "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": "Used & Pre-owned Cars",
        "itemListElement": [
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Product",
              "name": "Second Hand Cars",
              "category": "Automotive"
            }
          }
        ]
      },
      "priceRange": "₹₹-₹₹₹₹"
    };
  };

  const generateWebsiteSchema = () => {
    return {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": settings.site_name,
      "url": "http://localhost:3002",
      "potentialAction": {
        "@type": "SearchAction",
        "target": "http://localhost:3002/?search={search_term_string}",
        "query-input": "required name=search_term_string"
      }
    };
  };

  const generateBreadcrumbSchema = () => {
    return {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "http://localhost:3002"
        }
      ]
    };
  };

  const schemas = [
    generateOrganizationSchema(),
    generateWebsiteSchema(),
    generateBreadcrumbSchema()
  ];

  return (
    <>
      {schemas.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    </>
  );
}

