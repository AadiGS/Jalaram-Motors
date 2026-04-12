'use client';

import { useState, useEffect } from 'react';
import { Save, Upload, RefreshCw } from 'lucide-react';
import api, { getBackendUrl } from '@/lib/api';
import CarouselManager from '@/components/CarouselManager';
import TestimonialManager from '@/components/TestimonialManager';
import { useAuthStore } from '@/store/authStore';

interface Settings {
  id: string;
  site_name: string;
  company_logo_url: string | null;
  carousel_enabled: boolean;
  carousel_delay_seconds: number;
  copyright_text: string;
  site_provider_name: string | null;
  site_provider_logo_url: string | null;
  site_provider_contact: {
    phone?: string;
    email?: string;
    website?: string;
  } | null;
  default_dealer_id: string | null;
  products_per_page: number;
  enable_product_likes: boolean;
  enable_testimonials: boolean;
  testimonial_delay_seconds: number;
  enable_welcome_popup: boolean;
  welcome_popup_image_url: string | null;
  enable_enquiry: boolean;
  smtp_host: string | null;
  smtp_port: number | null;
  smtp_secure: boolean;
  smtp_user: string | null;
  smtp_password: string | null;
  smtp_from_email: string | null;
  smtp_from_name: string | null;
  enquiry_email_subject: string;
  enquiry_email_body: string;
  enquiry_thank_you_message: string;
  enable_watermark: boolean;
  watermark_text: string;
  watermark_position_horizontal: 'left' | 'center' | 'right';
  watermark_position_vertical: 'top' | 'center' | 'bottom';
  watermark_opacity: number;
  watermark_color: string;
  watermark_font_size: number;
  price_ranges: string | { label: string; value: number }[];
}

interface Dealer {
  id: string;
  name: string;
  active: boolean;
}

export default function SettingsPage() {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [dealers, setDealers] = useState<Dealer[]>([]);
  const [activeTab, setActiveTab] = useState<'general' | 'carousel' | 'footer' | 'features' | 'testimonials' | 'popup' | 'smtp' | 'watermark' | 'emi'>(
    isAdmin ? 'general' : 'carousel' // Non-admin users default to carousel tab
  );

  useEffect(() => {
    fetchSettings();
    fetchDealers();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await api.get('/settings');
      setSettings(response.data.data);
    } catch (error) {
      console.error('Failed to fetch settings:', error);
      alert('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const fetchDealers = async () => {
    try {
      const response = await api.get('/dealers');
      setDealers(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch dealers:', error);
    }
  };

  const handleSave = async () => {
    if (!settings) return;
    
    setSaving(true);
    try {
      const response = await api.put('/settings', settings);
      alert('Settings saved successfully!');
      // Refetch to ensure we have latest data
      await fetchSettings();
    } catch (error: any) {
      console.error('Failed to save settings:', error);
      alert(error.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (field: 'company_logo_url' | 'site_provider_logo_url' | 'welcome_popup_image_url', file: File) => {
    if (!settings) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/settings/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      const fileUrl = response.data.data.url;
      
      // Update settings with the uploaded file URL
      setSettings({
        ...settings,
        [field]: fileUrl,
      });
      
      alert('File uploaded successfully!');
    } catch (error: any) {
      console.error('Failed to upload file:', error);
      alert(error.response?.data?.message || 'Failed to upload file');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading settings...</div>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-500">Failed to load settings</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Site Settings</h1>
          <p className="mt-2 text-gray-600">
            Configure your site branding, carousel, and footer content
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? (
            <>
              <RefreshCw className="animate-spin -ml-1 mr-2 h-4 w-4" />
              Saving...
            </>
          ) : (
            <>
              <Save className="-ml-1 mr-2 h-4 w-4" />
              Save Settings
            </>
          )}
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 overflow-x-auto">
        <nav className="-mb-px flex space-x-8 min-w-max">
          {isAdmin && (
            <button
              onClick={() => setActiveTab('general')}
              className={`${
                activeTab === 'general'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              General & Branding
            </button>
          )}
          <button
            onClick={() => setActiveTab('carousel')}
            className={`${
              activeTab === 'carousel'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
          >
            Carousel
          </button>
          <button
            onClick={() => setActiveTab('features')}
            className={`${
              activeTab === 'features'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
          >
            Features
          </button>
          <button
            onClick={() => setActiveTab('testimonials')}
            className={`${
              activeTab === 'testimonials'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
          >
            Testimonials
          </button>
          <button
            onClick={() => setActiveTab('popup')}
            className={`${
              activeTab === 'popup'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
          >
            Welcome Popup
          </button>
          {isAdmin && (
            <button
              onClick={() => setActiveTab('smtp')}
              className={`${
                activeTab === 'smtp'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              SMTP & Enquiry
            </button>
          )}
          {isAdmin && (
            <button
              onClick={() => setActiveTab('watermark')}
              className={`${
                activeTab === 'watermark'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              Watermark
            </button>
          )}
          {isAdmin && (
            <button
              onClick={() => setActiveTab('emi')}
              className={`${
                activeTab === 'emi'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              EMI Settings
            </button>
          )}
          {isAdmin && (
            <button
              onClick={() => setActiveTab('footer')}
              className={`${
                activeTab === 'footer'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              Footer
            </button>
          )}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="bg-white shadow rounded-lg p-6">
        {/* General & Branding Tab */}
        {isAdmin && activeTab === 'general' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Site Branding</h3>
              
              {/* Site Name */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Site Name *
                </label>
                <input
                  type="text"
                  value={settings.site_name}
                  onChange={(e) => setSettings({ ...settings, site_name: e.target.value })}
                  className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="My Catalog Site"
                />
                <p className="mt-1 text-sm text-gray-500">
                  This will appear in browser tabs as "Site Name" (customer) and "Admin - Site Name" (admin panel)
                </p>
              </div>

              {/* Company Logo (Favicon) */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Company Logo (Favicon)
                </label>
                <div className="flex items-center space-x-4">
                  {settings.company_logo_url && (
                    <img
                      src={`${getBackendUrl()}${settings.company_logo_url}`}
                      alt="Company Logo"
                      className="h-12 w-12 object-contain border border-gray-300 rounded"
                    />
                  )}
                  <label className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                    <Upload className="mr-2 h-4 w-4" />
                    {settings.company_logo_url ? 'Change Logo' : 'Upload Logo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload('company_logo_url', file);
                      }}
                    />
                  </label>
                </div>
                <p className="mt-1 text-sm text-gray-500">
                  Recommended: Square image (256x256px or larger). Used as favicon for both customer and admin sites.
                </p>
              </div>

              {/* Default Dealer */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Default Dealer
                </label>
                <select
                  value={settings.default_dealer_id || ''}
                  onChange={(e) => setSettings({ ...settings, default_dealer_id: e.target.value || null })}
                  className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">-- No Default --</option>
                  {dealers.filter(d => d.active).map(dealer => (
                    <option key={dealer.id} value={dealer.id}>
                      {dealer.name}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-sm text-gray-500">
                  If multiple dealers are active, this will be pre-selected on the customer site
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Features Tab */}
        {activeTab === 'features' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Product & Site Features</h3>
              
              {/* Products Per Page */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Products Per Page
                </label>
                <input
                  type="number"
                  min="6"
                  max="100"
                  value={settings.products_per_page}
                  onChange={(e) => setSettings({ ...settings, products_per_page: parseInt(e.target.value) || 15 })}
                  className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="mt-1 text-sm text-gray-500">
                  Number of products to display per page on the customer site (default: 15)
                </p>
              </div>

              {/* Enable Product Likes */}
              <div className="mb-6">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={settings.enable_product_likes}
                    onChange={(e) => setSettings({ ...settings, enable_product_likes: e.target.checked })}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm font-medium text-gray-700">
                    Enable Product Likes
                  </span>
                </label>
                <p className="mt-1 text-sm text-gray-500 ml-6">
                  When enabled, customers can like products. A heart icon will appear on each product card, and like counts will be visible.
                </p>
              </div>

              {/* Price Ranges */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search Price Ranges
                </label>
                <div className="space-y-2">
                  {(() => {
                    const ranges = typeof settings.price_ranges === 'string' 
                      ? JSON.parse(settings.price_ranges || '[]')
                      : settings.price_ranges || [];
                    
                    return ranges.map((range: any, index: number) => (
                      <div key={index} className="flex gap-2 items-center">
                        <input
                          type="text"
                          placeholder="Label (e.g., Under ₹ 5 Lakh)"
                          value={range.label}
                          onChange={(e) => {
                            const newRanges = [...ranges];
                            newRanges[index] = { ...range, label: e.target.value };
                            setSettings({ ...settings, price_ranges: JSON.stringify(newRanges) });
                          }}
                          className="flex-1 border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                        <input
                          type="number"
                          placeholder="Value"
                          value={range.value}
                          onChange={(e) => {
                            const newRanges = [...ranges];
                            newRanges[index] = { ...range, value: parseInt(e.target.value) || 0 };
                            setSettings({ ...settings, price_ranges: JSON.stringify(newRanges) });
                          }}
                          className="w-40 border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const newRanges = ranges.filter((_: any, i: number) => i !== index);
                            setSettings({ ...settings, price_ranges: JSON.stringify(newRanges) });
                          }}
                          className="px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                        >
                          Remove
                        </button>
                      </div>
                    ));
                  })()}
                  <button
                    type="button"
                    onClick={() => {
                      const ranges = typeof settings.price_ranges === 'string' 
                        ? JSON.parse(settings.price_ranges || '[]')
                        : settings.price_ranges || [];
                      ranges.push({ label: '', value: 0 });
                      setSettings({ ...settings, price_ranges: JSON.stringify(ranges) });
                    }}
                    className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Add Price Range
                  </button>
                </div>
                <p className="mt-1 text-sm text-gray-500">
                  Configure price range options for the search widget. Customers will be able to filter products by these price ranges.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Carousel Tab */}
        {activeTab === 'carousel' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Homepage Carousel</h3>
              
              {/* Enable Carousel */}
              <div className="mb-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={settings.carousel_enabled}
                    onChange={(e) => setSettings({ ...settings, carousel_enabled: e.target.checked })}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm font-medium text-gray-700">
                    Enable homepage carousel
                  </span>
                </label>
              </div>

              {/* Carousel Delay */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Slide Delay (seconds)
                </label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={settings.carousel_delay_seconds}
                  onChange={(e) => setSettings({ ...settings, carousel_delay_seconds: parseInt(e.target.value) || 5 })}
                  className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  disabled={!settings.carousel_enabled}
                />
                <p className="mt-1 text-sm text-gray-500">
                  How long each image displays before transitioning to the next
                </p>
              </div>

              <div className="border-t pt-6 mt-6">
                <h4 className="text-base font-medium text-gray-900 mb-4">Carousel Images</h4>
                <CarouselManager />
              </div>
            </div>
          </div>
        )}

        {/* Testimonials Tab */}
        {activeTab === 'testimonials' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Customer Testimonials</h3>
              
              {/* Enable Testimonials */}
              <div className="mb-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={settings.enable_testimonials}
                    onChange={(e) => setSettings({ ...settings, enable_testimonials: e.target.checked })}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm font-medium text-gray-700">
                    Enable testimonials section on customer site
                  </span>
                </label>
                <p className="mt-1 text-sm text-gray-500 ml-6">
                  When enabled, a testimonial carousel will appear above the footer
                </p>
              </div>

              {/* Testimonial Delay */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Auto-scroll Delay (seconds)
                </label>
                <input
                  type="number"
                  min="3"
                  max="30"
                  value={settings.testimonial_delay_seconds}
                  onChange={(e) => setSettings({ ...settings, testimonial_delay_seconds: parseInt(e.target.value) || 5 })}
                  className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  disabled={!settings.enable_testimonials}
                />
                <p className="mt-1 text-sm text-gray-500">
                  Time each testimonial displays before auto-scrolling to the next
                </p>
              </div>

              <div className="border-t pt-6 mt-6">
                <h4 className="text-base font-medium text-gray-900 mb-4">Manage Testimonials</h4>
                <TestimonialManager />
              </div>
            </div>
          </div>
        )}

        {/* Welcome Popup Tab */}
        {activeTab === 'popup' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Welcome Popup Configuration</h3>
              
              {/* Enable Welcome Popup */}
              <div className="mb-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={settings.enable_welcome_popup}
                    onChange={(e) => setSettings({ ...settings, enable_welcome_popup: e.target.checked })}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm font-medium text-gray-700">
                    Enable welcome popup on homepage
                  </span>
                </label>
                <p className="mt-1 text-sm text-gray-500 ml-6">
                  Show a popup with confetti effect when users visit the site for the first time in a session
                </p>
              </div>

              {/* Popup Image */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Popup Image
                </label>
                <div className="flex items-center space-x-4">
                  {settings.welcome_popup_image_url && (
                    <img
                      src={`${getBackendUrl()}${settings.welcome_popup_image_url}`}
                      alt="Welcome Popup"
                      className="h-32 w-auto object-contain border border-gray-300 rounded"
                    />
                  )}
                  <label className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                    <Upload className="mr-2 h-4 w-4" />
                    {settings.welcome_popup_image_url ? 'Change Image' : 'Upload Image'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload('welcome_popup_image_url', file);
                      }}
                    />
                  </label>
                </div>
                <p className="mt-1 text-sm text-gray-500">
                  Upload an attractive image or banner (recommended: 800x600px). This will display in the center of the screen with confetti animation.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* SMTP & Enquiry Tab */}
        {isAdmin && activeTab === 'smtp' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Email & Enquiry Configuration</h3>
              
              {/* Enable Enquiry */}
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={settings.enable_enquiry}
                    onChange={(e) => setSettings({ ...settings, enable_enquiry: e.target.checked })}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm font-medium text-gray-700">
                    Enable Product Enquiry System
                  </span>
                </label>
                <p className="mt-1 text-sm text-gray-500 ml-6">
                  Allow customers to send enquiries about products. Enquiries will be emailed to dealers and showrooms.
                </p>
              </div>

              <div className="border-t pt-6">
                <h4 className="text-base font-medium text-gray-900 mb-4">SMTP Email Configuration</h4>
                <p className="text-sm text-gray-600 mb-4">
                  Configure your email server settings to send enquiry notifications
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      SMTP Host *
                    </label>
                    <input
                      type="text"
                      value={settings.smtp_host || ''}
                      onChange={(e) => setSettings({ ...settings, smtp_host: e.target.value || null })}
                      className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="smtp.gmail.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      SMTP Port *
                    </label>
                    <input
                      type="number"
                      value={settings.smtp_port || 587}
                      onChange={(e) => setSettings({ ...settings, smtp_port: parseInt(e.target.value) || 587 })}
                      className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="587"
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={settings.smtp_secure}
                      onChange={(e) => setSettings({ ...settings, smtp_secure: e.target.checked })}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm font-medium text-gray-700">
                      Use SSL/TLS (Secure connection)
                    </span>
                  </label>
                  <p className="mt-1 text-sm text-gray-500 ml-6">
                    Recommended for most email providers (Gmail, Outlook, etc.)
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      SMTP Username/Email *
                    </label>
                    <input
                      type="text"
                      value={settings.smtp_user || ''}
                      onChange={(e) => setSettings({ ...settings, smtp_user: e.target.value || null })}
                      className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="your-email@gmail.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      SMTP Password *
                    </label>
                    <input
                      type="password"
                      value={settings.smtp_password || ''}
                      onChange={(e) => setSettings({ ...settings, smtp_password: e.target.value || null })}
                      className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      From Email *
                    </label>
                    <input
                      type="email"
                      value={settings.smtp_from_email || ''}
                      onChange={(e) => setSettings({ ...settings, smtp_from_email: e.target.value || null })}
                      className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="noreply@yoursite.com"
                    />
                    <p className="mt-1 text-xs text-gray-500">Email address shown in 'From' field</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      From Name
                    </label>
                    <input
                      type="text"
                      value={settings.smtp_from_name || ''}
                      onChange={(e) => setSettings({ ...settings, smtp_from_name: e.target.value || null })}
                      className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Product Catalog"
                    />
                    <p className="mt-1 text-xs text-gray-500">Name shown in 'From' field</p>
                  </div>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-4">
                  <h5 className="text-sm font-medium text-yellow-900 mb-2">
                    📧 Gmail Configuration Example
                  </h5>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    <li>• Host: smtp.gmail.com</li>
                    <li>• Port: 587</li>
                    <li>• Secure: Yes (checked)</li>
                    <li>• Username: your-email@gmail.com</li>
                    <li>• Password: App-specific password (not your Gmail password)</li>
                    <li className="mt-2 text-xs">
                      <a href="https://support.google.com/accounts/answer/185833" target="_blank" className="underline">
                        Learn how to create Gmail app password →
                      </a>
                    </li>
                  </ul>
                </div>

                <div className="border-t pt-6 mt-6">
                  <h4 className="text-base font-medium text-gray-900 mb-4">Product Enquiry Email Template</h4>
                  <p className="text-sm text-gray-600 mb-4">
                    Customize the email that customers receive when they submit a product enquiry
                  </p>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Subject
                    </label>
                    <input
                      type="text"
                      value={settings.enquiry_email_subject || 'Product Enquiry: {PRODUCT_NAME}'}
                      onChange={(e) => setSettings({ ...settings, enquiry_email_subject: e.target.value })}
                      className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Product Enquiry: {PRODUCT_NAME}"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      Available variables: <code className="bg-gray-100 px-1 py-0.5 rounded">{'{PRODUCT_NAME}'}</code>, <code className="bg-gray-100 px-1 py-0.5 rounded">{'{PRODUCT_URL}'}</code>
                    </p>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Body (HTML Format)
                    </label>
                    <textarea
                      value={settings.enquiry_email_body || ''}
                      onChange={(e) => setSettings({ ...settings, enquiry_email_body: e.target.value })}
                      rows={12}
                      className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                      placeholder={`<!DOCTYPE html>
<html>
<head><title>Product Enquiry</title></head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
  <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
    <h2 style="color: #2563eb;">New Product Enquiry</h2>
    <p>You have received a new enquiry for:</p>
    <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
      <a href="{PRODUCT_URL}" style="color: #2563eb; text-decoration: none; font-size: 16px; font-weight: bold;">{PRODUCT_NAME}</a>
    </div>
    <h3>Customer Details:</h3>
    <p><strong>Name:</strong> {CUSTOMER_NAME}</p>
    <p><strong>Email:</strong> {CUSTOMER_EMAIL}</p>
    <p><strong>Phone:</strong> {CUSTOMER_PHONE}</p>
    <p><strong>Message:</strong><br>{CUSTOMER_MESSAGE}</p>
  </div>
</body>
</html>`}
                    />
                    <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-sm font-medium text-blue-900 mb-2">Available Variables:</p>
                      <div className="grid grid-cols-2 gap-2 text-xs text-blue-700">
                        <div><code className="bg-white px-2 py-1 rounded">{'{PRODUCT_URL}'}</code> - Product page link</div>
                        <div><code className="bg-white px-2 py-1 rounded">{'{PRODUCT_NAME}'}</code> - Product title</div>
                        <div><code className="bg-white px-2 py-1 rounded">{'{CUSTOMER_NAME}'}</code> - Customer's name</div>
                        <div><code className="bg-white px-2 py-1 rounded">{'{CUSTOMER_EMAIL}'}</code> - Customer's email</div>
                        <div><code className="bg-white px-2 py-1 rounded">{'{CUSTOMER_PHONE}'}</code> - Customer's phone</div>
                        <div><code className="bg-white px-2 py-1 rounded">{'{CUSTOMER_MESSAGE}'}</code> - Customer's message</div>
                      </div>
                      <p className="text-xs text-blue-600 mt-2">
                        These variables will be automatically replaced with actual values when the email is sent.
                      </p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Thank You Message
                    </label>
                    <textarea
                      value={settings.enquiry_thank_you_message || 'Thank you for your enquiry! We will contact you soon.'}
                      onChange={(e) => setSettings({ ...settings, enquiry_thank_you_message: e.target.value })}
                      rows={3}
                      className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Thank you for your enquiry! We will contact you soon."
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      This message will be shown to customers after they submit an enquiry.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Watermark Tab */}
        {isAdmin && activeTab === 'watermark' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Image Watermark Configuration</h3>
              <p className="text-sm text-gray-600 mb-6">
                Add a text watermark to all product images displayed on your site. This helps protect your images and brand them with your business name.
              </p>
              
              {/* Debug Info */}
             {/*
             } <div className="mb-4 p-3 bg-gray-100 rounded text-xs font-mono">
                <div><strong>Debug Info:</strong></div>
                <div>Enabled: {settings.enable_watermark ? 'Yes' : 'No'}</div>
                <div>Text: {settings.watermark_text || '(empty)'}</div>
                <div>Position: {settings.watermark_position_horizontal}/{settings.watermark_position_vertical}</div>
                <div>Opacity: {settings.watermark_opacity}%</div>
                <div>Color: {settings.watermark_color}</div>
                <div>Font Size: {settings.watermark_font_size}px</div>
              </div>
              */}

              {/* Enable Watermark */}
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={settings.enable_watermark}
                    onChange={(e) => setSettings({ ...settings, enable_watermark: e.target.checked })}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm font-medium text-gray-700">
                    Enable Watermark on All Images
                  </span>
                </label>
                <p className="mt-1 text-sm text-gray-500 ml-6">
                  When enabled, all product images will display a watermark overlay with your custom text
                </p>
              </div>

              {settings.enable_watermark && (
                <div className="space-y-6 border-t pt-6">
                  {/* Watermark Text */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Watermark Text *
                    </label>
                    <input
                      type="text"
                      value={settings.watermark_text}
                      onChange={(e) => setSettings({ ...settings, watermark_text: e.target.value })}
                      className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Jalaram Motors"
                      required
                    />
                    <p className="mt-1 text-sm text-gray-500">
                      The text that will appear as a watermark on all images
                    </p>
                  </div>

                  {/* Position Settings */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Horizontal Position *
                      </label>
                      <select
                        value={settings.watermark_position_horizontal}
                        onChange={(e) => setSettings({ ...settings, watermark_position_horizontal: e.target.value as 'left' | 'center' | 'right' })}
                        className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="left">Left</option>
                        <option value="center">Center</option>
                        <option value="right">Right</option>
                      </select>
                      <p className="mt-1 text-sm text-gray-500">
                        Where the watermark appears horizontally
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Vertical Position *
                      </label>
                      <select
                        value={settings.watermark_position_vertical}
                        onChange={(e) => setSettings({ ...settings, watermark_position_vertical: e.target.value as 'top' | 'center' | 'bottom' })}
                        className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="top">Top</option>
                        <option value="center">Center</option>
                        <option value="bottom">Bottom</option>
                      </select>
                      <p className="mt-1 text-sm text-gray-500">
                        Where the watermark appears vertically
                      </p>
                    </div>
                  </div>

                  {/* Appearance Settings */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Opacity (%)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={settings.watermark_opacity}
                        onChange={(e) => setSettings({ ...settings, watermark_opacity: parseInt(e.target.value) || 50 })}
                        className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                      <p className="mt-1 text-sm text-gray-500">
                        0 = invisible, 100 = fully visible
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Text Color
                      </label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="color"
                          value={settings.watermark_color}
                          onChange={(e) => setSettings({ ...settings, watermark_color: e.target.value })}
                          className="h-10 w-20 border border-gray-300 rounded cursor-pointer"
                        />
                        <input
                          type="text"
                          value={settings.watermark_color}
                          onChange={(e) => setSettings({ ...settings, watermark_color: e.target.value })}
                          className="flex-1 border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          placeholder="#ffffff"
                        />
                      </div>
                      <p className="mt-1 text-sm text-gray-500">
                        Color of the watermark text
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Font Size (px)
                      </label>
                      <input
                        type="number"
                        min="8"
                        max="72"
                        value={settings.watermark_font_size}
                        onChange={(e) => setSettings({ ...settings, watermark_font_size: parseInt(e.target.value) || 16 })}
                        className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                      <p className="mt-1 text-sm text-gray-500">
                        Size of the watermark text
                      </p>
                    </div>
                  </div>

                  {/* Preview */}
                  <div className="border-t pt-6">
                    <h4 className="text-base font-medium text-gray-900 mb-4">Watermark Preview</h4>
                    <div className="relative w-full h-64 bg-gray-200 rounded-lg overflow-hidden flex items-center justify-center">
                      <div className="text-gray-400 text-sm">Sample Product Image</div>
                      <div
                        className="absolute pointer-events-none"
                        style={{
                          [settings.watermark_position_vertical === 'top' ? 'top' : settings.watermark_position_vertical === 'bottom' ? 'bottom' : 'top']: 
                            settings.watermark_position_vertical === 'center' ? '50%' : '1rem',
                          [settings.watermark_position_horizontal === 'left' ? 'left' : settings.watermark_position_horizontal === 'right' ? 'right' : 'left']: 
                            settings.watermark_position_horizontal === 'center' ? '50%' : '1rem',
                          transform: settings.watermark_position_vertical === 'center' && settings.watermark_position_horizontal === 'center' 
                            ? 'translate(-50%, -50%)' 
                            : settings.watermark_position_vertical === 'center' 
                            ? 'translateY(-50%)' 
                            : settings.watermark_position_horizontal === 'center' 
                            ? 'translateX(-50%)' 
                            : 'none',
                          color: settings.watermark_color,
                          opacity: settings.watermark_opacity / 100,
                          fontSize: `${settings.watermark_font_size}px`,
                          fontWeight: 'bold',
                          textShadow: '1px 1px 2px rgba(0,0,0,0.5)',
                        }}
                      >
                        {settings.watermark_text || 'Watermark Text'}
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-gray-500">
                      This preview shows how the watermark will appear on your product images
                    </p>
                  </div>
                </div>
              )}

              {!settings.enable_watermark && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mt-4">
                  <p className="text-sm text-gray-600">
                    Enable watermark to configure text, position, and appearance settings.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer Tab */}
        {isAdmin && activeTab === 'footer' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Footer Configuration</h3>
              
              {/* Copyright Text */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Copyright Text
                </label>
                <textarea
                  value={settings.copyright_text}
                  onChange={(e) => setSettings({ ...settings, copyright_text: e.target.value })}
                  rows={3}
                  className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="© {YEAR} {SITE_NAME}. All rights reserved."
                />
                <p className="mt-1 text-sm text-gray-500">
                  Use {'{YEAR}'} for current year and {'{SITE_NAME}'} for site name. HTML is supported.
                </p>
              </div>

              {/* Site Credits Section */}
              <div className="border-t pt-6">
                <h4 className="text-base font-medium text-gray-900 mb-4">
                  "Created & Hosted By" Section
                </h4>

                {/* Provider Name */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Provider Name
                  </label>
                  <input
                    type="text"
                    value={settings.site_provider_name || ''}
                    onChange={(e) => setSettings({ ...settings, site_provider_name: e.target.value || null })}
                    className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Your Company Name"
                  />
                </div>

                {/* Provider Logo */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Provider Logo
                  </label>
                  <div className="flex items-center space-x-4">
                    {settings.site_provider_logo_url && (
                      <img
                        src={`${getBackendUrl()}${settings.site_provider_logo_url}`}
                        alt="Provider Logo"
                        className="h-12 w-auto object-contain border border-gray-300 rounded"
                      />
                    )}
                    <label className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                      <Upload className="mr-2 h-4 w-4" />
                      {settings.site_provider_logo_url ? 'Change Logo' : 'Upload Logo'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileUpload('site_provider_logo_url', file);
                        }}
                      />
                    </label>
                  </div>
                </div>

                {/* Provider Contact */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={settings.site_provider_contact?.phone || ''}
                      onChange={(e) => setSettings({
                        ...settings,
                        site_provider_contact: {
                          ...settings.site_provider_contact,
                          phone: e.target.value,
                        },
                      })}
                      className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="+1 234 567 8900"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      value={settings.site_provider_contact?.email || ''}
                      onChange={(e) => setSettings({
                        ...settings,
                        site_provider_contact: {
                          ...settings.site_provider_contact,
                          email: e.target.value,
                        },
                      })}
                      className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="contact@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Website
                    </label>
                    <input
                      type="url"
                      value={settings.site_provider_contact?.website || ''}
                      onChange={(e) => setSettings({
                        ...settings,
                        site_provider_contact: {
                          ...settings.site_provider_contact,
                          website: e.target.value,
                        },
                      })}
                      className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="https://example.com"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* EMI Settings Tab */}
        {isAdmin && activeTab === 'emi' && (
          <div className="bg-white shadow rounded-lg p-6">
            <div className="mb-4">
              <h2 className="text-xl font-semibold mb-2">EMI Settings</h2>
              <p className="text-gray-600">
                Manage EMI calculator settings, banks, and interest configurations.
              </p>
              <a 
                href="/dashboard/settings/emi" 
                className="inline-block mt-4 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
              >
                Open EMI Settings Manager
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-medium text-blue-900 mb-2">
          💡 What's Next?
        </h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Configure your site name and logo above</li>
          <li>• Set up the carousel for your homepage</li>
          <li>• Add footer copyright and provider information</li>
          <li>• Don't forget to click "Save Settings" when done!</li>
        </ul>
      </div>
    </div>
  );
}
