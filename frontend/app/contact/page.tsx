'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { getApiUrl, getBaseUrl } from '@/lib/api';
import { getSiteSettings, SiteSettings } from '@/lib/settingsCache';
import Link from 'next/link';
import { ArrowLeft, MapPin, Phone, Mail, Building2 } from 'lucide-react';
import Footer from '@/components/Footer';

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
  contact: {
    phone?: string;
    email?: string;
  };
  active: boolean;
}

export default function ContactPage() {
  const [dealer, setDealer] = useState<Dealer | null>(null);
  const [showrooms, setShowrooms] = useState<Showroom[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSiteSettings().then(s => setSiteSettings(s));
    fetchContactInfo();
  }, []);

  const fetchContactInfo = async () => {
    try {
      // Get selected dealer from session storage
      const selectedDealerId = sessionStorage.getItem('selected_dealer_id');
      
      let dealerId = selectedDealerId;
      
      if (!dealerId) {
        // Fetch default dealer
        const settingsRes = await axios.get(`${getApiUrl()}/settings`);
        dealerId = settingsRes.data.data.default_dealer_id;
        
        if (!dealerId) {
          // Fetch first active dealer
          const dealersRes = await axios.get(`${getApiUrl()}/dealers/public`);
          const activeDealers = (dealersRes.data.data || []).filter((d: any) => d.active);
          if (activeDealers.length > 0) {
            dealerId = activeDealers[0].id;
          }
        }
      }
      
      if (dealerId) {
        // Fetch dealer details
        const dealerRes = await axios.get(`${getApiUrl()}/dealers/public/${dealerId}`);
        setDealer(dealerRes.data.data);
        
        // Fetch showrooms for this dealer
        const showroomsRes = await axios.get(`${getApiUrl()}/showrooms/public`);
        const dealerShowrooms = (showroomsRes.data.data || []).filter(
          (s: Showroom) => s.dealer_id === dealerId && s.active
        );
        setShowrooms(dealerShowrooms);
      }
    } catch (error) {
      console.error('Failed to fetch contact info:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col not-prose">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3">
              {siteSettings?.company_logo_url && (
                <img
                  src={`${getBaseUrl()}${siteSettings.company_logo_url}`}
                  alt={siteSettings.site_name || 'Logo'}
                  className="h-8 w-8 sm:h-10 sm:w-10 object-contain"
                />
              )}
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                {siteSettings?.site_name || 'Jalaram Motors'}
              </h1>
            </div>
            <nav className="flex space-x-2 sm:space-x-4 text-sm sm:text-base">
              <Link href="/" className="text-gray-700 hover:text-gray-900">
                Home
              </Link>
              <Link href="/about" className="text-gray-700 hover:text-gray-900">
                About
              </Link>
              <Link href="/contact" className="text-gray-700 hover:text-gray-900 font-semibold">
                Contact
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-grow not-prose">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 not-prose">
          {/* Back Button */}
          <Link
            href="/"
            className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-6"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Products
          </Link>

          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-gray-500">Loading...</div>
            </div>
          ) : (
            <>
              {/* Page Title */}
              <div className="mb-8">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Contact Us</h2>
                <p className="mt-2 text-gray-600">
                  Get in touch with us at our head office or any of our branches
                </p>
              </div>

              {/* Head Office / Main Contact */}
              {dealer && (
                <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
                  <div className="flex items-start gap-4 mb-6">
                    {dealer.logo_url && (
                      <img
                        src={`${getBaseUrl()}${dealer.logo_url}`}
                        alt={dealer.name}
                        className="h-16 w-16 object-contain"
                      />
                    )}
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">{dealer.name}</h3>
                      <p className="text-sm text-gray-500">Head Office</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                    {dealer.contact_name && (
                      <div>
                        <h4 className="text-sm font-semibold text-gray-700 mb-2">Contact Person</h4>
                        <p className="text-gray-900">{dealer.contact_name}</p>
                      </div>
                    )}

                    {dealer.contact_address && (
                      <div>
                        <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          Address
                        </h4>
                        <p className="text-gray-900">{dealer.contact_address}</p>
                      </div>
                    )}

                    {dealer.contact_phone && (
                      <div>
                        <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                          <Phone className="h-4 w-4" />
                          Phone
                        </h4>
                        <a
                          href={`tel:${dealer.contact_phone}`}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          {dealer.contact_phone}
                        </a>
                      </div>
                    )}

                    {dealer.contact_email && (
                      <div>
                        <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          Email
                        </h4>
                        <a
                          href={`mailto:${dealer.contact_email}`}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          {dealer.contact_email}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Showrooms / Branches */}
              {showrooms.length > 0 && (
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-6">
                    Our Branches ({showrooms.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {showrooms.map((showroom) => (
                      <div
                        key={showroom.id}
                        className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start gap-3 mb-4">
                          <Building2 className="h-6 w-6 text-blue-600 flex-shrink-0 mt-1" />
                          <div>
                            <h4 className="text-lg font-semibold text-gray-900">
                              {showroom.name}
                            </h4>
                            <p className="text-sm text-gray-500">Branch Office</p>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div>
                            <div className="flex items-start gap-2 text-sm">
                              <MapPin className="h-4 w-4 text-gray-400 flex-shrink-0 mt-0.5" />
                              <div>
                                <p className="text-gray-900">{showroom.address}</p>
                                <p className="text-gray-600">
                                  {showroom.city}, {showroom.state} - {showroom.pincode}
                                </p>
                              </div>
                            </div>
                          </div>

                          {showroom.contact?.phone && (
                            <div className="flex items-center gap-2 text-sm">
                              <Phone className="h-4 w-4 text-gray-400" />
                              <a
                                href={`tel:${showroom.contact.phone}`}
                                className="text-blue-600 hover:text-blue-800"
                              >
                                {showroom.contact.phone}
                              </a>
                            </div>
                          )}

                          {showroom.contact?.email && (
                            <div className="flex items-center gap-2 text-sm">
                              <Mail className="h-4 w-4 text-gray-400" />
                              <a
                                href={`mailto:${showroom.contact.email}`}
                                className="text-blue-600 hover:text-blue-800 break-all"
                              >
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
                <div className="text-center py-12 bg-white rounded-lg shadow-sm">
                  <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No branch offices at the moment</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}

