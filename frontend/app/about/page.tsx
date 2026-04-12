'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { getApiUrl, getBaseUrl } from '@/lib/api';
import { getSiteSettings, SiteSettings } from '@/lib/settingsCache';
import Link from 'next/link';
import { ArrowLeft, Menu } from 'lucide-react';
import Footer from '@/components/Footer';
import MobileMenu from '@/components/MobileMenu';

interface Dealer {
  id: string;
  name: string;
  about_us_html: string | null;
}

export default function AboutPage() {
  const [dealer, setDealer] = useState<Dealer | null>(null);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    getSiteSettings().then(s => setSiteSettings(s));
    fetchDealerInfo();
  }, []);

  const fetchDealerInfo = async () => {
    try {
      const selectedDealerId = sessionStorage.getItem('selected_dealer_id');

      if (selectedDealerId) {
        const response = await axios.get(`${getApiUrl()}/dealers/public/${selectedDealerId}`);
        setDealer(response.data.data);
      } else {
        const settingsRes = await axios.get(`${getApiUrl()}/settings`);
        const dealerId = settingsRes.data.data.default_dealer_id;

        if (dealerId) {
          const response = await axios.get(`${getApiUrl()}/dealers/public/${dealerId}`);
          setDealer(response.data.data);
        } else {
          const dealersRes = await axios.get(`${getApiUrl()}/dealers/public`);
          const activeDealers = (dealersRes.data.data || []).filter((d: any) => d.active);
          if (activeDealers.length > 0) {
            const response = await axios.get(`${getApiUrl()}/dealers/public/${activeDealers[0].id}`);
            setDealer(response.data.data);
          }
        }
      }
    } catch (error) {
      console.error('Failed to fetch dealer info:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        siteName={siteSettings?.site_name || 'Jalaram Motors'}
      />

      {/* Header — matches home page */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            {/* Hamburger — mobile only */}
            <button
              type="button"
              className="lg:hidden -ml-2 p-2 rounded-md text-gray-700 hover:text-gray-900 hover:bg-gray-100"
              onClick={() => setMobileMenuOpen(true)}
            >
              <span className="sr-only">Open menu</span>
              <Menu className="h-6 w-6" />
            </button>

            {/* Logo + site name */}
            <div className="flex items-center gap-2 sm:gap-3">
              {siteSettings?.company_logo_url && (
                <img
                  src={`${getBaseUrl()}${siteSettings.company_logo_url}`}
                  alt={siteSettings.site_name || 'Logo'}
                  className="h-8 w-8 sm:h-10 sm:w-10 object-contain"
                />
              )}
              <h1 className="text-lg sm:text-2xl font-bold text-gray-900 truncate">
                {siteSettings?.site_name || 'Jalaram Motors'}
              </h1>
            </div>

            {/* Desktop nav — hidden on mobile */}
            <nav className="hidden lg:flex space-x-4 text-sm">
              <Link href="/" className="text-gray-700 hover:text-gray-900">Home</Link>
              <Link href="/about" className="text-gray-700 hover:text-gray-900 font-semibold">About Us</Link>
              <Link href="/contact" className="text-gray-700 hover:text-gray-900">Contact</Link>
            </nav>

            {/* Spacer so logo stays centred on mobile */}
            <div className="lg:hidden w-10" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-grow">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
          <Link
            href="/"
            className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-4 sm:mb-6 text-sm sm:text-base"
          >
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Back to Products
          </Link>

          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-gray-500">Loading...</div>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 lg:p-8">
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-4 sm:mb-6">
                About {dealer?.name || 'Us'}
              </h2>

              {dealer?.about_us_html ? (
                <div
                  className="prose prose-sm sm:prose-base lg:prose-lg max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-a:text-blue-600 prose-strong:text-gray-900"
                  dangerouslySetInnerHTML={{ __html: dealer.about_us_html }}
                />
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-500">About us content is not yet available.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
