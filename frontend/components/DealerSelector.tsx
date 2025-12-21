'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { getApiUrl, getBaseUrl } from '@/lib/api';
import { Building2, ChevronDown } from 'lucide-react';

interface Dealer {
  id: string;
  name: string;
  logo_url?: string;
  active: boolean;
}

interface Settings {
  default_dealer_id: string | null;
}

export default function DealerSelector({ 
  onDealerChange 
}: { 
  onDealerChange: (dealerId: string) => void 
}) {
  const [dealers, setDealers] = useState<Dealer[]>([]);
  const [selectedDealerId, setSelectedDealerId] = useState<string>('');
  const [settings, setSettings] = useState<Settings | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    fetchDealers();
  }, []);

  const fetchDealers = async () => {
    try {
      const [dealersRes, settingsRes] = await Promise.all([
        axios.get(`${getApiUrl()}/dealers/public`),
        axios.get(`${getApiUrl()}/settings`),
      ]);

      const activeDealers = (dealersRes.data.data || []).filter((d: Dealer) => d.active);
      setDealers(activeDealers);
      setSettings(settingsRes.data.data);

      // Set default dealer
      if (activeDealers.length > 0) {
        // Check session storage first
        const sessionDealer = sessionStorage.getItem('selected_dealer_id');
        
        if (sessionDealer && activeDealers.find((d: Dealer) => d.id === sessionDealer)) {
          setSelectedDealerId(sessionDealer);
          onDealerChange(sessionDealer);
        } else if (settingsRes.data.data.default_dealer_id) {
          setSelectedDealerId(settingsRes.data.data.default_dealer_id);
          onDealerChange(settingsRes.data.data.default_dealer_id);
        } else {
          // Use first active dealer
          setSelectedDealerId(activeDealers[0].id);
          onDealerChange(activeDealers[0].id);
        }
      }
    } catch (error) {
      console.error('Failed to fetch dealers:', error);
    }
  };

  const handleDealerSelect = (dealerId: string) => {
    setSelectedDealerId(dealerId);
    sessionStorage.setItem('selected_dealer_id', dealerId);
    onDealerChange(dealerId);
    setShowDropdown(false);
  };

  const selectedDealer = dealers.find(d => d.id === selectedDealerId);

  // Don't show selector if only one dealer or no dealers
  if (dealers.length <= 1) {
    return null;
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
      >
        {selectedDealer?.logo_url && (
          <img
            src={`${getBaseUrl()}${selectedDealer.logo_url}`}
            alt={selectedDealer.name}
            className="h-6 w-6 object-contain"
          />
        )}
        {selectedDealer ? (
          <span className="text-sm font-medium text-gray-900">{selectedDealer.name}</span>
        ) : (
          <span className="text-sm font-medium text-gray-900">Select Dealer</span>
        )}
        <ChevronDown className={`h-4 w-4 text-gray-500 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown */}
      {showDropdown && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowDropdown(false)}
          />
          
          {/* Dropdown Menu */}
          <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-20">
            <div className="py-2">
              <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase">
                Select Dealer
              </div>
              {dealers.map((dealer) => (
                <button
                  key={dealer.id}
                  onClick={() => handleDealerSelect(dealer.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors ${
                    dealer.id === selectedDealerId ? 'bg-blue-50' : ''
                  }`}
                >
                  {dealer.logo_url ? (
                    <img
                      src={`${getBaseUrl()}${dealer.logo_url}`}
                      alt={dealer.name}
                      className="h-8 w-8 object-contain"
                    />
                  ) : (
                    <Building2 className="h-8 w-8 text-gray-400" />
                  )}
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium text-gray-900">{dealer.name}</p>
                    {dealer.id === selectedDealerId && (
                      <p className="text-xs text-blue-600">Currently selected</p>
                    )}
                  </div>
                  {dealer.id === settings?.default_dealer_id && (
                    <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">
                      Default
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

