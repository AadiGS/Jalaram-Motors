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
        "postalCode": showroom.postalCode || "",
        "addressCountry": "IN"
      },
      "telephone": showroom.phone,
      "email": showroom.email,
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": showroom.latitude,
        "longitude": showroom.longitude
      }
    }));

    return {
      "@context": "https://schema.org",
      "@type": "AutoDealer",
      "@id": "https://www.jalarammotors.com",
      "name": settings.site_name,
      "url": "https://www.jalarammotors.com",
      "logo": settings.company_logo_url 
        ? `${getBaseUrl()}${settings.company_logo_url}` 
        : undefined,
      "description": `Buy certified used cars in Gujarat. Quality pre-owned vehicles with warranty and best prices across Anand, Ahmedabad, and Vadodara.`,
      "sameAs": [],
      "areaServed": [
        {
          "@type": "State",
          "name": "Gujarat",
          "containsPlace": [
            { "@type": "City", "name": "Anand" },
            { "@type": "City", "name": "Ahmedabad" },
            { "@type": "City", "name": "Vadodara" },
            { "@type": "City", "name": "Surat" },
            { "@type": "City", "name": "Rajkot" }
          ]
        }
      ],
      "contactPoint": dealers.filter((d: any) => d.active).map((dealer: any) => ({
        "@type": "ContactPoint",
        "telephone": dealer.contact_phone,
        "email": dealer.contact_email,
        "contactType": "sales",
        "areaServed": "IN-GJ",
        "availableLanguage": ["en-IN", "hi-IN", "gu-IN"]
      })),
      "location": locations.length > 0 ? locations : undefined,
      "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": "Used & Pre-owned Cars in Gujarat",
        "itemListElement": [
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Car",
              "name": "Certified Pre-Owned Cars",
              "category": "Used Cars"
            }
          }
        ]
      },
      "priceRange": "₹₹-₹₹₹₹",
      "paymentAccepted": ["Cash", "Credit Card", "Debit Card", "EMI"],
      "currenciesAccepted": "INR"
    };
  };

  const generateWebsiteSchema = () => {
    return {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": settings.site_name,
      "url": "https://www.jalarammotors.com",
      "description": "Buy quality used cars in Gujarat. Certified pre-owned vehicles with warranty.",
      "inLanguage": "en-IN",
      "potentialAction": {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": "https://www.jalarammotors.com/?search={search_term_string}"
        },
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
          "name": "Used Cars Gujarat",
          "item": "https://www.jalarammotors.com"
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

