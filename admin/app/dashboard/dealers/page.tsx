'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Building2, MapPin } from 'lucide-react';
import api, { getBackendUrl } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

interface Dealer {
  id: string;
  name: string;
  slug: string;
  contact_info: any;
  active: boolean;
  created_at: string;
  showroom_count?: number;
}

interface Showroom {
  id: string;
  dealer_id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  contact: any;
  active: boolean;
  created_at: string;
  product_count?: number;
}

export default function DealersPage() {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
  
  const [dealers, setDealers] = useState<Dealer[]>([]);
  const [showrooms, setShowrooms] = useState<Showroom[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDealerForm, setShowDealerForm] = useState(false);
  const [showShowroomForm, setShowShowroomForm] = useState(false);
  const [editingDealerId, setEditingDealerId] = useState<string | null>(null);
  const [editingShowroomId, setEditingShowroomId] = useState<string | null>(null);
  
  const [dealerFormData, setDealerFormData] = useState({
    name: '',
    contact_info: { email: '', phone: '' },
    active: true,
    logo_url: '',
    about_us_html: '',
    contact_name: '',
    contact_address: '',
    contact_phone: '',
    contact_email: '',
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  
  const [showroomFormData, setShowroomFormData] = useState({
    dealer_id: '',
    name: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    contact: { email: '', phone: '' },
    active: true,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [dealersRes, showroomsRes] = await Promise.all([
        api.get('/dealers'),
        api.get('/showrooms'),
      ]);
      setDealers(dealersRes.data.data || []);
      setShowrooms(showroomsRes.data.data || []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Build tree structure
  const buildTree = () => {
    return dealers.map(dealer => ({
      ...dealer,
      showrooms: showrooms.filter(s => s.dealer_id === dealer.id)
    }));
  };

  const handleDealerEdit = async (dealer: Dealer) => {
    setEditingDealerId(dealer.id);
    
    // Fetch full dealer details
    try {
      const response = await api.get(`/dealers/${dealer.id}`);
      const fullDealer = response.data.data;
      
      setDealerFormData({
        name: fullDealer.name,
        contact_info: fullDealer.contact_info || { email: '', phone: '' },
        active: fullDealer.active,
        logo_url: fullDealer.logo_url || '',
        about_us_html: fullDealer.about_us_html || '',
        contact_name: fullDealer.contact_name || '',
        contact_address: fullDealer.contact_address || '',
        contact_phone: fullDealer.contact_phone || '',
        contact_email: fullDealer.contact_email || '',
      });
      setShowDealerForm(true);
    } catch (error) {
      console.error('Failed to fetch dealer details:', error);
    }
  };

  const handleShowroomEdit = (showroom: Showroom) => {
    setEditingShowroomId(showroom.id);
    setShowroomFormData({
      dealer_id: showroom.dealer_id,
      name: showroom.name,
      address: showroom.address,
      city: showroom.city,
      state: showroom.state,
      pincode: showroom.pincode,
      contact: showroom.contact || { email: '', phone: '' },
      active: showroom.active,
    });
    setShowShowroomForm(true);
  };

  const handleDealerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let logoUrl = dealerFormData.logo_url;
      
      // Upload logo if file selected
      if (logoFile) {
        const formData = new FormData();
        formData.append('file', logoFile);
        
        const uploadRes = await api.post('/settings/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        logoUrl = uploadRes.data.data.file_path;
      }
      
      const dataToSave = {
        ...dealerFormData,
        logo_url: logoUrl,
      };
      
      if (editingDealerId) {
        await api.put(`/dealers/${editingDealerId}`, dataToSave);
      } else {
        await api.post('/dealers', dataToSave);
      }
      setShowDealerForm(false);
      setEditingDealerId(null);
      setDealerFormData({ 
        name: '', 
        contact_info: { email: '', phone: '' }, 
        active: true,
        logo_url: '',
        about_us_html: '',
        contact_name: '',
        contact_address: '',
        contact_phone: '',
        contact_email: '',
      });
      setLogoFile(null);
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to save dealer');
    }
  };

  const handleShowroomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingShowroomId) {
        await api.put(`/showrooms/${editingShowroomId}`, showroomFormData);
      } else {
        await api.post('/showrooms', showroomFormData);
      }
      setShowShowroomForm(false);
      setEditingShowroomId(null);
      setShowroomFormData({
        dealer_id: '',
        name: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        contact: { email: '', phone: '' },
        active: true,
      });
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to save showroom');
    }
  };

  const handleToggleDealerActive = async (dealer: Dealer) => {
    try {
      await api.put(`/dealers/${dealer.id}`, {
        name: dealer.name,
        contact_info: dealer.contact_info,
        active: !dealer.active,
      });
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to update dealer');
    }
  };

  const handleToggleShowroomActive = async (showroom: Showroom) => {
    try {
      await api.put(`/showrooms/${showroom.id}`, {
        ...showroom,
        active: !showroom.active,
      });
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to update showroom');
    }
  };

  const handleDeleteDealer = async (id: string) => {
    if (!confirm('Are you sure? This will also delete all associated showrooms.')) return;
    try {
      await api.delete(`/dealers/${id}`);
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to delete dealer');
    }
  };

  const handleDeleteShowroom = async (id: string) => {
    if (!confirm('Are you sure you want to delete this showroom?')) return;
    try {
      await api.delete(`/showrooms/${id}`);
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to delete showroom');
    }
  };

  const treeData = buildTree();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Dealers & Showrooms</h1>
        <p className="mt-1 sm:mt-2 text-sm sm:text-base text-gray-600">
          Manage dealer organizations and their showroom locations
        </p>
      </div>

      {/* Action Buttons */}
      <div className="mb-6 flex gap-3">
        {isAdmin && (
          <button
            onClick={() => {
              setEditingDealerId(null);
              setDealerFormData({ 
                name: '', 
                contact_info: { email: '', phone: '' }, 
                active: true,
                logo_url: '',
                about_us_html: '',
                contact_name: '',
                contact_address: '',
                contact_phone: '',
                contact_email: '',
              });
              setShowDealerForm(true);
            }}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            <Building2 className="mr-2 h-4 w-4" />
            Add Dealer
          </button>
        )}
        <button
          onClick={() => {
            setEditingShowroomId(null);
            setShowroomFormData({
              dealer_id: '',
              name: '',
              address: '',
              city: '',
              state: '',
              pincode: '',
              contact: { email: '', phone: '' },
              active: true,
            });
            setShowShowroomForm(true);
          }}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
        >
          <MapPin className="mr-2 h-4 w-4" />
          Add Showroom
        </button>
      </div>

      {/* Dealer Form */}
      {showDealerForm && (
        <div className="mb-6 bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            {editingDealerId ? 'Edit Dealer' : 'New Dealer'}
          </h3>
          <form onSubmit={handleDealerSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Name *</label>
              <input
                type="text"
                required
                value={dealerFormData.name}
                onChange={(e) => setDealerFormData({ ...dealerFormData, name: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            {/* Logo Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Dealer Logo</label>
              <div className="mt-1 flex items-center gap-4">
                {dealerFormData.logo_url && !logoFile && (
                  <img
                    src={`${getBackendUrl()}${dealerFormData.logo_url}`}
                    alt="Current logo"
                    className="h-16 w-16 object-contain border border-gray-200 rounded"
                  />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setLogoFile(e.target.files[0]);
                    }
                  }}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>
              {logoFile && (
                <p className="mt-1 text-xs text-green-600">New logo selected: {logoFile.name}</p>
              )}
            </div>
            
            {/* Dealer Contact Information for Footer */}
            <div className="border-t pt-4 mt-4">
              <h4 className="text-sm font-medium text-gray-900 mb-3">Contact Information (for footer)</h4>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Contact Name</label>
                  <input
                    type="text"
                    value={dealerFormData.contact_name}
                    onChange={(e) => setDealerFormData({ ...dealerFormData, contact_name: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Address</label>
                  <textarea
                    rows={2}
                    value={dealerFormData.contact_address}
                    onChange={(e) => setDealerFormData({ ...dealerFormData, contact_address: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Phone</label>
                    <input
                      type="tel"
                      value={dealerFormData.contact_phone}
                      onChange={(e) => setDealerFormData({ ...dealerFormData, contact_phone: e.target.value })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <input
                      type="email"
                      value={dealerFormData.contact_email}
                      onChange={(e) => setDealerFormData({ ...dealerFormData, contact_email: e.target.value })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>
            
            {/* About Us HTML Content */}
            <div className="border-t pt-4 mt-4">
              <label className="block text-sm font-medium text-gray-700">About Us Content (HTML)</label>
              <textarea
                rows={8}
                value={dealerFormData.about_us_html}
                onChange={(e) => setDealerFormData({ ...dealerFormData, about_us_html: e.target.value })}
                placeholder="Enter HTML content for About Us page..."
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-mono text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="mt-1 text-xs text-gray-500">
                HTML content displayed on the About Us page for this dealer
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Admin Email</label>
                <input
                  type="email"
                  value={dealerFormData.contact_info.email}
                  onChange={(e) =>
                    setDealerFormData({
                      ...dealerFormData,
                      contact_info: { ...dealerFormData.contact_info, email: e.target.value },
                    })
                  }
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="mt-1 text-xs text-gray-500">For internal admin purposes</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Admin Phone</label>
                <input
                  type="tel"
                  value={dealerFormData.contact_info.phone}
                  onChange={(e) =>
                    setDealerFormData({
                      ...dealerFormData,
                      contact_info: { ...dealerFormData.contact_info, phone: e.target.value },
                    })
                  }
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="mt-1 text-xs text-gray-500">For internal admin purposes</p>
              </div>
            </div>
            <div>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={dealerFormData.active}
                  onChange={(e) => setDealerFormData({ ...dealerFormData, active: e.target.checked })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="text-sm font-medium text-gray-700">Active</span>
              </label>
              <p className="mt-1 text-xs text-gray-500">
                Inactive dealers and their showrooms will be hidden from customers
              </p>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => {
                  setShowDealerForm(false);
                  setEditingDealerId(null);
                  setDealerFormData({ 
                    name: '', 
                    contact_info: { email: '', phone: '' }, 
                    active: true,
                    logo_url: '',
                    about_us_html: '',
                    contact_name: '',
                    contact_address: '',
                    contact_phone: '',
                    contact_email: '',
                  });
                  setLogoFile(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                {editingDealerId ? 'Update Dealer' : 'Create Dealer'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Showroom Form */}
      {showShowroomForm && (
        <div className="mb-6 bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            {editingShowroomId ? 'Edit Showroom' : 'New Showroom'}
          </h3>
          <form onSubmit={handleShowroomSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Dealer *</label>
              <select
                required
                value={showroomFormData.dealer_id}
                onChange={(e) => setShowroomFormData({ ...showroomFormData, dealer_id: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Dealer</option>
                {dealers.map((dealer) => (
                  <option key={dealer.id} value={dealer.id}>
                    {dealer.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Showroom Name *</label>
              <input
                type="text"
                required
                value={showroomFormData.name}
                onChange={(e) => setShowroomFormData({ ...showroomFormData, name: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Address *</label>
              <input
                type="text"
                required
                value={showroomFormData.address}
                onChange={(e) => setShowroomFormData({ ...showroomFormData, address: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">City *</label>
                <input
                  type="text"
                  required
                  value={showroomFormData.city}
                  onChange={(e) => setShowroomFormData({ ...showroomFormData, city: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">State *</label>
                <input
                  type="text"
                  required
                  value={showroomFormData.state}
                  onChange={(e) => setShowroomFormData({ ...showroomFormData, state: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Pincode *</label>
                <input
                  type="text"
                  required
                  value={showroomFormData.pincode}
                  onChange={(e) => setShowroomFormData({ ...showroomFormData, pincode: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input
                  type="email"
                  value={showroomFormData.contact.email}
                  onChange={(e) =>
                    setShowroomFormData({
                      ...showroomFormData,
                      contact: { ...showroomFormData.contact, email: e.target.value },
                    })
                  }
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Phone</label>
                <input
                  type="tel"
                  value={showroomFormData.contact.phone}
                  onChange={(e) =>
                    setShowroomFormData({
                      ...showroomFormData,
                      contact: { ...showroomFormData.contact, phone: e.target.value },
                    })
                  }
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-900 font-medium focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <div>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={showroomFormData.active}
                  onChange={(e) => setShowroomFormData({ ...showroomFormData, active: e.target.checked })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="text-sm font-medium text-gray-700">Active</span>
              </label>
              <p className="mt-1 text-xs text-gray-500">
                Inactive showrooms will be hidden from customers
              </p>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => {
                  setShowShowroomForm(false);
                  setEditingShowroomId(null);
                  setShowroomFormData({
                    dealer_id: '',
                    name: '',
                    address: '',
                    city: '',
                    state: '',
                    pincode: '',
                    contact: { email: '', phone: '' },
                    active: true,
                  });
                }}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-green-600 hover:bg-green-700"
              >
                {editingShowroomId ? 'Update Showroom' : 'Create Showroom'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tree View Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        {treeData.length === 0 ? (
          <div className="text-center py-12">
            <Building2 className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No dealers</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by creating a new dealer.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Products
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {treeData.map((dealer) => (
                <React.Fragment key={dealer.id}>
                  {/* Dealer Row */}
                  <tr className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm font-medium text-gray-900">
                        <Building2 className="h-4 w-4 mr-2 text-blue-600" />
                        {dealer.name}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">-</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {dealer.contact_info?.email || dealer.contact_info?.phone || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                      {dealer.showroom_count !== undefined ? dealer.showroom_count : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleToggleDealerActive(dealer)}
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full cursor-pointer transition-colors ${
                          dealer.active
                            ? 'bg-green-100 text-green-800 hover:bg-green-200'
                            : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                        }`}
                        title={`Click to ${dealer.active ? 'deactivate' : 'activate'}`}
                      >
                        {dealer.active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {isAdmin ? (
                        <>
                          <button
                            onClick={() => handleDealerEdit(dealer)}
                            className="text-blue-600 hover:text-blue-900 mr-4"
                            title="Edit dealer"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteDealer(dealer.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete dealer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      ) : (
                        <span className="text-sm text-gray-400">View only</span>
                      )}
                    </td>
                  </tr>
                  
                  {/* Showroom Rows (Indented) */}
                  {dealer.showrooms && dealer.showrooms.map((showroom) => (
                    <tr key={showroom.id} className="bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center text-sm font-medium text-gray-900" style={{ paddingLeft: '2rem' }}>
                          <span className="text-gray-400 mr-2">└─</span>
                          <MapPin className="h-4 w-4 mr-2 text-green-600" />
                          {showroom.name}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {showroom.city}, {showroom.state}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {showroom.contact?.email || showroom.contact?.phone || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                        {showroom.product_count !== undefined ? showroom.product_count : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => handleToggleShowroomActive(showroom)}
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full cursor-pointer transition-colors ${
                            showroom.active
                              ? 'bg-green-100 text-green-800 hover:bg-green-200'
                              : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                          }`}
                          title={`Click to ${showroom.active ? 'deactivate' : 'activate'}`}
                        >
                          {showroom.active ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleShowroomEdit(showroom)}
                          className="text-blue-600 hover:text-blue-900 mr-4"
                          title="Edit showroom"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteShowroom(showroom.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete showroom"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </div>
    </div>
  );
}
