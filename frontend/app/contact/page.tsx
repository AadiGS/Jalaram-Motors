'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { getApiUrl, getBaseUrl } from '@/lib/api';
import { getSiteSettings, SiteSettings } from '@/lib/settingsCache';
import Link from 'next/link';
import { ArrowLeft, MapPin, Phone, Mail, Building2, Menu } from 'lucide-react';
import Footer from '@/components/Footer';
import MobileMenu from '@/components/MobileMenu';

interface Dealer {
  id: string;
  name: string;
  logo_url?: string;
  contact_name?: string;
  contact_address?: string;
  contact_phone?: string;
  contact_email?: string;
}

interface Showroom {
  id: string;
  dealer_id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  contact: { phone?: string; email?: string };
  active: boolean;
}

export default function ContactPage() {
  const [dealer, setDealer] = useState<Dealer | null>(null);
  const [showrooms, setShowrooms] = useState<Showroom[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    getSiteSettings().then(s => setSiteSettings(s));
    fetchContactInfo();
  }, []);

  const fetchContactInfo = async () => {
    try {
      const selectedDealerId = sessionStorage.getItem('selected_dealer_id');
      let dealerId = selectedDealerId;

      if (!dealerId) {
        const settingsRes = await axios.get(`${getApiUrl()}/settings`);
        dealerId = settingsRes.data.data.default_dealer_id;

        if (!dealerId) {
          const dealersRes = await axios.get(`${getApiUrl()}/dealers/public`);
          const activeDealers = (dealersRes.data.data || []).filter((d: any) => d.active);
          if (activeDealers.length > 0) dealerId = activeDealers[0].id;
        }
      }

      if (dealerId) {
        const dealerRes = await axios.get(`${getApiUrl()}/dealers/public/${dealerId}`);
        setDealer(dealerRes.data.data);

        const showroomsRes = await axios.get(`${getApiUrl()}/showrooms/public`);
        setShowrooms(
          (showroomsRes.data.data || []).filter(
            (s: Showroom) => s.dealer_id === dealerId && s.active,
          ),
        );
      }
    } catch (error) {
      console.error('Failed to fetch contact info:', error);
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
              <Link href="/about" className="text-gray-700 hover:text-gray-900">About Us</Link>
              <Link href="/contact" className="text-gray-700 hover:text-gray-900 font-semibold">Contact</Link>
            </nav>

            {/* Spacer so logo stays centred on mobile */}
            <div className="lg:hidden w-10" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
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
            <>
              <div className="mb-5 sm:mb-8">
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Contact Us</h2>
                <p className="mt-1 sm:mt-2 text-sm sm:text-base text-gray-600">
                  Get in touch with us at our head office or any of our branches
                </p>
              </div>

              {/* Head Office */}
              {dealer && (
                <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 mb-6 sm:mb-8">
                  <div className="flex items-start gap-3 sm:gap-4 mb-4 sm:mb-6">
                    {dealer.logo_url && (
                      <img
                        src={`${getBaseUrl()}${dealer.logo_url}`}
                        alt={dealer.name}
                        className="h-12 w-12 sm:h-16 sm:w-16 object-contain flex-shrink-0"
                      />
                    )}
                    <div>
                      <h3 className="text-lg sm:text-2xl font-bold text-gray-900">{dealer.name}</h3>
                      <p className="text-xs sm:text-sm text-gray-500">Head Office</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    {dealer.contact_name && (
                      <div>
                        <h4 className="text-xs sm:text-sm font-semibold text-gray-700 mb-1">Contact Person</h4>
                        <p className="text-sm sm:text-base text-gray-900">{dealer.contact_name}</p>
                      </div>
                    )}
                    {dealer.contact_address && (
                      <div>
                        <h4 className="text-xs sm:text-sm font-semibold text-gray-700 mb-1 flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4" />Address
                        </h4>
                        <p className="text-sm sm:text-base text-gray-900">{dealer.contact_address}</p>
                      </div>
                    )}
                    {dealer.contact_phone && (
                      <div>
                        <h4 className="text-xs sm:text-sm font-semibold text-gray-700 mb-1 flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4" />Phone
                        </h4>
                        <a href={`tel:${dealer.contact_phone}`} className="text-sm sm:text-base text-blue-600 hover:text-blue-800">
                          {dealer.contact_phone}
                        </a>
                      </div>
                    )}
                    {dealer.contact_email && (
                      <div>
                        <h4 className="text-xs sm:text-sm font-semibold text-gray-700 mb-1 flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 sm:h-4 sm:w-4" />Email
                        </h4>
                        <a href={`mailto:${dealer.contact_email}`} className="text-sm sm:text-base text-blue-600 hover:text-blue-800 break-all">
                          {dealer.contact_email}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Branches */}
              {showrooms.length > 0 && (
                <div>
                  <h3 className="text-lg sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6">
                    Our Branches ({showrooms.length})
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                    {showrooms.map((showroom) => (
                      <div
                        key={showroom.id}
                        className="bg-white rounded-lg shadow-sm p-4 sm:p-6 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start gap-3 mb-3 sm:mb-4">
                          <Building2 className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <h4 className="text-base sm:text-lg font-semibold text-gray-900">{showroom.name}</h4>
                            <p className="text-xs sm:text-sm text-gray-500">Branch Office</p>
                          </div>
                        </div>

                        <div className="space-y-2 sm:space-y-3">
                          <div className="flex items-start gap-2 text-xs sm:text-sm">
                            <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-gray-400 flex-shrink-0 mt-0.5" />
                            <div>
                              <p className="text-gray-900">{showroom.address}</p>
                              <p className="text-gray-600">{showroom.city}, {showroom.state} - {showroom.pincode}</p>
                            </div>
                          </div>
                          {showroom.contact?.phone && (
                            <div className="flex items-center gap-2 text-xs sm:text-sm">
                              <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-gray-400 flex-shrink-0" />
                              <a href={`tel:${showroom.contact.phone}`} className="text-blue-600 hover:text-blue-800">
                                {showroom.contact.phone}
                              </a>
                            </div>
                          )}
                          {showroom.contact?.email && (
                            <div className="flex items-center gap-2 text-xs sm:text-sm">
                              <Mail className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-gray-400 flex-shrink-0" />
                              <a href={`mailto:${showroom.contact.email}`} className="text-blue-600 hover:text-blue-800 break-all">
                                {showroom.contact.email}
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {showrooms.length === 0 && dealer && (
                <div className="text-center py-10 sm:py-12 bg-white rounded-lg shadow-sm">
                  <Building2 className="h-10 w-10 sm:h-12 sm:w-12 text-gray-400 mx-auto mb-3 sm:mb-4" />
                  <p className="text-sm sm:text-base text-gray-500">No branch offices at the moment</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
