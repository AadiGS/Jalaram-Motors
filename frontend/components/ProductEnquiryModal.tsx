'use client';

import { useState, useEffect } from 'react';
import { X, Mail, Send } from 'lucide-react';
import axios from 'axios';
import { getApiUrl } from '@/lib/api';

interface ProductEnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId: string;
  productName: string;
  productUrl: string;
}

interface EnquirySettings {
  enable_enquiry: boolean;
  enquiry_email_subject: string;
  enquiry_email_body: string;
  enquiry_thank_you_message: string;
}

export default function ProductEnquiryModal({
  isOpen,
  onClose,
  productId,
  productName,
  productUrl,
}: ProductEnquiryModalProps) {
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [settings, setSettings] = useState<EnquirySettings | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });

  useEffect(() => {
    if (isOpen) {
      fetchSettings();
      // Reset form when modal opens
      setFormData({
        name: '',
        email: '',
        phone: '',
        message: '',
      });
    }
  }, [isOpen]);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${getApiUrl()}/settings`);
      const data = response.data.data;
      setSettings({
        enable_enquiry: data.enable_enquiry || false,
        enquiry_email_subject: data.enquiry_email_subject || 'Product Enquiry: {PRODUCT_NAME}',
        enquiry_email_body: data.enquiry_email_body || '',
        enquiry_thank_you_message: data.enquiry_thank_you_message || 'Thank you for your enquiry! We will contact you soon.',
      });
    } catch (error) {
      console.error('Failed to fetch enquiry settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.phone) {
      alert('Please fill in all required fields');
      return;
    }

    setSending(true);
    try {
      // Replace variables in email body and subject
      const emailSubject = (settings?.enquiry_email_subject || '')
        .replace(/{PRODUCT_NAME}/g, productName)
        .replace(/{PRODUCT_URL}/g, productUrl);

      const emailBody = (settings?.enquiry_email_body || '')
        .replace(/{PRODUCT_URL}/g, productUrl)
        .replace(/{PRODUCT_NAME}/g, productName)
        .replace(/{CUSTOMER_NAME}/g, formData.name)
        .replace(/{CUSTOMER_EMAIL}/g, formData.email)
        .replace(/{CUSTOMER_PHONE}/g, formData.phone)
        .replace(/{CUSTOMER_MESSAGE}/g, formData.message);

      await axios.post(`${getApiUrl()}/enquiries`, {
        product_id: productId,
        customer_name: formData.name,
        customer_email: formData.email,
        customer_phone: formData.phone,
        message: formData.message,
      });

      alert(settings?.enquiry_thank_you_message || 'Thank you for your enquiry! We will contact you soon.');
      onClose();
    } catch (error) {
      console.error('Failed to send enquiry:', error);
      alert('Failed to send enquiry. Please try again later.');
    } finally {
      setSending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div
          className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
          onClick={onClose}
        ></div>

        {/* Center modal */}
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          {/* Header */}
          <div className="bg-primary px-6 py-4 flex items-center justify-between">
            <div className="flex items-center">
              <Mail className="h-6 w-6 text-white mr-3" />
              <h3 className="text-xl font-bold text-white">Product Enquiry</h3>
            </div>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Body */}
          <div className="bg-white px-6 py-5">
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm font-medium text-blue-900">Enquiring about:</p>
              <p className="text-sm text-blue-700 mt-1">{productName}</p>
              <a
                href={productUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-600 hover:underline mt-1 inline-block"
              >
                {productUrl}
              </a>
            </div>

            {loading ? (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    Your Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="your.email@example.com"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="+91 1234567890"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                    Message (Optional)
                  </label>
                  <textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="Any specific questions or requirements..."
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={sending}
                    className="flex-1 px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-light transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {sending ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Send Enquiry
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
