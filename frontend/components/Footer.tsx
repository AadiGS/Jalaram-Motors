'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { getApiUrl, getBaseUrl } from '@/lib/api';
import { Mail, Phone, Globe, MapPin } from 'lucide-react';

interface Settings {
  site_name: string;
  copyright_text: string;
  site_provider_name: string | null;
  site_provider_logo_url: string | null;
  site_provider_contact: {
    phone?: string;
    email?: string;
    website?: string;
  } | null;
}

interface Dealer {
  id: string;
  name: string;
  contact_name?: string;
  contact_address?: string;
  contact_phone?: string;
  contact_email?: string;
}

export default function Footer({ selectedDealerId }: { selectedDealerId?: string | null }) {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [dealer, setDealer] = useState<Dealer | null>(null);

  useEffect(() => {
    fetchFooterData();
  }, [selectedDealerId]);

  const fetchFooterData = async () => {
    try {
      const settingsRes = await axios.get(`${getApiUrl()}/settings`);
      setSettings(settingsRes.data.data);

      // Fetch dealer info if selected
      if (selectedDealerId) {
        const dealerRes = await axios.get(`${getApiUrl()}/dealers/${selectedDealerId}`);
        setDealer(dealerRes.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch footer data:', error);
    }
  };

  const getCopyrightText = () => {
    if (!settings) return '';
    
    const currentYear = new Date().getFullYear();
    return settings.copyright_text
      .replace(/{YEAR}/g, currentYear.toString())
      .replace(/{SITE_NAME}/g, settings.site_name);
  };

  return (
    <footer className="bg-gray-900 text-gray-300 not-prose" style={{ all: 'unset', display: 'block', backgroundColor: '#111827', color: '#d1d5db', width: '100%' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" style={{ fontFamily: 'inherit', fontSize: 'inherit', lineHeight: 'inherit' }}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8" style={{ color: '#d1d5db' }}>
          {/* Left Side - Dealer Contact & Quick Links */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
            {/* Dealer Contact Information */}
            {dealer && (
              <div>
                <h3 className="text-white text-lg font-semibold mb-4" style={{ color: '#ffffff' }}>Contact Us</h3>
                <div className="space-y-3">
                  {dealer.contact_name && (
                    <p className="text-gray-400 font-medium" style={{ color: '#9ca3af' }}>{dealer.contact_name}</p>
                  )}
                  {dealer.contact_address && (
                    <div className="flex items-start gap-2">
                      <MapPin className="h-5 w-5 text-gray-400 flex-shrink-0 mt-0.5" />
                      <p className="text-sm" style={{ color: '#d1d5db' }}>{dealer.contact_address}</p>
                    </div>
                  )}
                  {dealer.contact_phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-5 w-5 text-gray-400" />
                      <a href={`tel:${dealer.contact_phone}`} className="text-sm hover:text-white" style={{ color: '#d1d5db', textDecoration: 'none' }}>
                        {dealer.contact_phone}
                      </a>
                    </div>
                  )}
                  {dealer.contact_email && (
                    <div className="flex items-center gap-2">
                      <Mail className="h-5 w-5 text-gray-400" />
                      <a href={`mailto:${dealer.contact_email}`} className="text-sm hover:text-white" style={{ color: '#d1d5db', textDecoration: 'none' }}>
                        {dealer.contact_email}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Quick Links */}
            <div>
              <h3 className="text-white text-lg font-semibold mb-4" style={{ color: '#ffffff !important' }}>Quick Links</h3>
              <ul className="space-y-2" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                <li style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                  <a href="/" className="text-sm hover:text-white transition-colors" style={{ color: '#d1d5db', textDecoration: 'none' }}>
                    Used Cars in Gujarat (Anand, Ahmedabad, Vadodara etc.)
                  </a>
                </li>
                <li style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                  <a href="/about" className="text-sm hover:text-white transition-colors" style={{ color: '#d1d5db', textDecoration: 'none' }}>
                    About Us
                  </a>
                </li>
                <li style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                  <a href="/contact" className="text-sm hover:text-white transition-colors" style={{ color: '#d1d5db', textDecoration: 'none' }}>
                    Contact
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Side - Developed By */}
          {settings?.site_provider_name && (
            <div className="flex justify-start lg:justify-end">
              <div className="w-full lg:max-w-sm">
                <h3 className="text-white text-lg font-semibold mb-4" style={{ color: '#ffffff' }}>Developed By</h3>
                <div className="flex items-start gap-4">
                  {/* Logo - Bigger and more prominent */}
                  {settings.site_provider_logo_url && (
                    <div className="flex-shrink-0">
                      <img
                        src={`${getBaseUrl()}${settings.site_provider_logo_url}`}
                        alt={settings.site_provider_name}
                        className="h-20 w-20 object-contain"
                      />
                    </div>
                  )}
                  
                  {/* Info */}
                  <div className="flex-1 space-y-2">
                    <p className="text-base font-semibold text-white" style={{ color: '#ffffff' }}>
                      {settings.site_provider_name}
                    </p>
                    {settings.site_provider_contact && (
                      <div className="space-y-2">
                        {settings.site_provider_contact.phone && (
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-gray-400 flex-shrink-0" />
                            <a
                              href={`tel:${settings.site_provider_contact.phone}`}
                              className="text-sm hover:text-white transition-colors"
                              style={{ color: '#d1d5db', textDecoration: 'none' }}
                            >
                              {settings.site_provider_contact.phone}
                            </a>
                          </div>
                        )}
                        {settings.site_provider_contact.email && (
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-gray-400 flex-shrink-0" />
                            <a
                              href={`mailto:${settings.site_provider_contact.email}`}
                              className="text-sm hover:text-white transition-colors"
                              style={{ color: '#d1d5db', textDecoration: 'none' }}
                            >
                              {settings.site_provider_contact.email}
                            </a>
                          </div>
                        )}
                        {settings.site_provider_contact.website && (
                          <div className="flex items-center gap-2">
                            <Globe className="h-4 w-4 text-gray-400 flex-shrink-0" />
                            <a
                              href={settings.site_provider_contact.website.startsWith('http') ? settings.site_provider_contact.website : `https://${settings.site_provider_contact.website}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm hover:text-white transition-colors"
                              style={{ color: '#d1d5db', textDecoration: 'none' }}
                            >
                              Visit Website
                            </a>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-800 mt-8 pt-8 text-center">
          <p
            className="text-sm text-gray-400"
            style={{ color: '#9ca3af', fontSize: '0.875rem' }}
            dangerouslySetInnerHTML={{ __html: getCopyrightText() }}
          />
        </div>
      </div>
    </footer>
  );
}

