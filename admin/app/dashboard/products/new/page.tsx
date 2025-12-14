'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import api from '@/lib/api';
import Link from 'next/link';

interface Category {
  id: string;
  name: string;
}

interface Dealer {
  id: string;
  name: string;
}

interface Showroom {
  id: string;
  name: string;
  dealer_id: string;
}

interface CategoryAttribute {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  data_type: 'text' | 'number' | 'dropdown' | 'boolean' | 'date' | 'textarea';
  options?: string[];
  is_required: boolean;
  show_in_listing: boolean;
  display_order: number;
  unit?: string;
  active: boolean;
}

interface AttributeHierarchy {
  categoryId: string;
  categoryName: string;
  attributes: CategoryAttribute[];
}

export default function NewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [dealers, setDealers] = useState<Dealer[]>([]);
  const [showrooms, setShowrooms] = useState<Showroom[]>([]);
  const [selectedShowrooms, setSelectedShowrooms] = useState<string[]>([]);
  const [attributeHierarchy, setAttributeHierarchy] = useState<AttributeHierarchy[]>([]);
  const [attributeValues, setAttributeValues] = useState<Record<string, string>>({});
  
  const [formData, setFormData] = useState({
    title: '',
    sku: '',
    category_id: '',
    dealer_id: '',
    mrp: '',
    price: '',
    discounted_price: '',
    short_description: '',
    long_description: '',
    inventory_type: 'SINGLE',
    quantity: '',
    visibility: 'public',
    active: true,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [categoriesRes, dealersRes, showroomsRes] = await Promise.all([
        api.get('/categories'),
        api.get('/dealers'),
        api.get('/showrooms'),
      ]);
      setCategories(categoriesRes.data.data || []);
      setDealers(dealersRes.data.data || []);
      setShowrooms(showroomsRes.data.data || []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
  };

  // Fetch category attributes when category changes
  const fetchCategoryAttributes = async (categoryId: string) => {
    if (!categoryId) {
      setAttributeHierarchy([]);
      setAttributeValues({});
      return;
    }

    try {
      const response = await api.get(`/categories/${categoryId}/attributes/hierarchy`);
      const hierarchy = response.data.data || [];
      setAttributeHierarchy(hierarchy);
      
      // Initialize attribute values (empty for new product)
      const initialValues: Record<string, string> = {};
      hierarchy.forEach((level: AttributeHierarchy) => {
        level.attributes.forEach((attr) => {
          initialValues[attr.id] = '';
        });
      });
      setAttributeValues(initialValues);
    } catch (error) {
      console.error('Failed to fetch category attributes:', error);
      setAttributeHierarchy([]);
    }
  };

  // Handle category change
  const handleCategoryChange = (categoryId: string) => {
    setFormData({ ...formData, category_id: categoryId });
    fetchCategoryAttributes(categoryId);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate required attributes
      const requiredAttributes = attributeHierarchy.flatMap(level => 
        level.attributes.filter(attr => attr.is_required)
      );
      
      for (const attr of requiredAttributes) {
        if (!attributeValues[attr.id] || attributeValues[attr.id].trim() === '') {
          alert(`Please fill in required attribute: ${attr.name}`);
          setLoading(false);
          return;
        }
      }

      // Prepare attributes array
      const attributes = Object.entries(attributeValues)
        .filter(([_, value]) => value && value.trim() !== '')
        .map(([attribute_id, value]) => ({
          attribute_id,
          value: value.trim(),
        }));

      // Create product with attributes
      const productData = {
        ...formData,
        mrp: formData.mrp ? parseFloat(formData.mrp) : null,
        price: formData.price || null, // Keep as string for alphanumeric support
        discounted_price: formData.discounted_price || null, // Keep as string for alphanumeric support
        quantity: formData.quantity ? parseInt(formData.quantity, 10) : null,
        attributes, // Include attributes
      };

      const response = await api.post('/products', productData);
      const productId = response.data.data.id;

      // Assign showrooms if selected
      if (selectedShowrooms.length > 0) {
        await api.post(`/products/${productId}/showrooms`, {
          showroomIds: selectedShowrooms,
        });
      }

      router.push('/dashboard/products');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to create product');
      setLoading(false);
    }
  };

  const handleShowroomToggle = (showroomId: string) => {
    setSelectedShowrooms((prev) =>
      prev.includes(showroomId)
        ? prev.filter((id) => id !== showroomId)
        : [...prev, showroomId]
    );
  };

  const filteredShowrooms = showrooms.filter(
    (s) => !formData.dealer_id || s.dealer_id === formData.dealer_id
  );

  return (
    <div>
      <div className="mb-6">
        <Link
          href="/dashboard/products"
          className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Products
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">Add New Product</h1>
        <p className="mt-2 text-gray-600">Create a new product in your catalog</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Basic Information
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700">
                Product Title *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., 2024 Honda Civic LX"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                SKU
              </label>
              <input
                type="text"
                value={formData.sku}
                onChange={(e) =>
                  setFormData({ ...formData, sku: e.target.value })
                }
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., HC-2024-001"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                MRP (₹)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.mrp}
                onChange={(e) =>
                  setFormData({ ...formData, mrp: e.target.value })
                }
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Maximum Retail Price"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Price (₹)
              </label>
              <input
                type="text"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: e.target.value })
                }
                placeholder="e.g., 25000 or Contact for Price"
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="mt-1 text-xs text-gray-500">
                💡 <strong>Tip:</strong> You can enter numeric values (e.g., 25000) or text (e.g., "Contact for Price", "POA", "Call for Quote")
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Discounted Price (₹)
              </label>
              <input
                type="text"
                value={formData.discounted_price}
                onChange={(e) =>
                  setFormData({ ...formData, discounted_price: e.target.value })
                }
                placeholder="e.g., 20000 or Best Offer"
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="mt-1 text-xs text-gray-500">
                💡 <strong>Tip:</strong> If discounted price is different from price, it will be shown with strikethrough on original price
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Category *
              </label>
              <select
                required
                value={formData.category_id}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Dealer *
              </label>
              <select
                required
                value={formData.dealer_id}
                onChange={(e) =>
                  setFormData({ ...formData, dealer_id: e.target.value })
                }
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Dealer</option>
                {dealers.map((dealer) => (
                  <option key={dealer.id} value={dealer.id}>
                    {dealer.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700">
                Short Description
              </label>
              <textarea
                value={formData.short_description}
                onChange={(e) =>
                  setFormData({ ...formData, short_description: e.target.value })
                }
                rows={2}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Brief description for listings"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700">
                Long Description
              </label>
              <textarea
                value={formData.long_description}
                onChange={(e) =>
                  setFormData({ ...formData, long_description: e.target.value })
                }
                rows={4}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Detailed description for product page"
              />
            </div>
          </div>
        </div>

        {/* Category Attributes */}
        {attributeHierarchy.length > 0 && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              Product Specifications
            </h2>
            <p className="text-sm text-gray-600 mb-6">
              Fill in the attributes for this product based on its category
            </p>
            
            {attributeHierarchy.map((level, levelIndex) => (
              <div key={level.categoryId} className="mb-6 last:mb-0">
                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs mr-2">
                    {levelIndex === 0 ? 'Root Category' : `Level ${levelIndex + 1}`}
                  </span>
                  {level.categoryName}
                </h3>
                
                {level.attributes.length === 0 ? (
                  <p className="text-sm text-gray-500 italic ml-4">No attributes defined for this category</p>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 ml-4">
                    {level.attributes.map((attr) => (
                      <div key={attr.id}>
                        <label className="block text-sm font-medium text-gray-700">
                          {attr.name}
                          {attr.is_required && <span className="text-red-500 ml-1">*</span>}
                          {attr.unit && <span className="text-gray-500 text-xs ml-1">({attr.unit})</span>}
                        </label>
                        
                        {/* Text input */}
                        {attr.data_type === 'text' && (
                          <input
                            type="text"
                            required={attr.is_required}
                            value={attributeValues[attr.id] || ''}
                            onChange={(e) => setAttributeValues({ ...attributeValues, [attr.id]: e.target.value })}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            placeholder={`Enter ${attr.name.toLowerCase()}`}
                          />
                        )}
                        
                        {/* Number input */}
                        {attr.data_type === 'number' && (
                          <input
                            type="number"
                            step="any"
                            required={attr.is_required}
                            value={attributeValues[attr.id] || ''}
                            onChange={(e) => setAttributeValues({ ...attributeValues, [attr.id]: e.target.value })}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            placeholder={`Enter ${attr.name.toLowerCase()}`}
                          />
                        )}
                        
                        {/* Dropdown */}
                        {attr.data_type === 'dropdown' && (
                          <select
                            required={attr.is_required}
                            value={attributeValues[attr.id] || ''}
                            onChange={(e) => setAttributeValues({ ...attributeValues, [attr.id]: e.target.value })}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          >
                            <option value="">Select {attr.name}</option>
                            {attr.options?.map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                        )}
                        
                        {/* Boolean (checkbox) */}
                        {attr.data_type === 'boolean' && (
                          <div className="mt-2">
                            <label className="inline-flex items-center">
                              <input
                                type="checkbox"
                                checked={attributeValues[attr.id] === 'true'}
                                onChange={(e) => setAttributeValues({ ...attributeValues, [attr.id]: e.target.checked ? 'true' : 'false' })}
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                              />
                              <span className="ml-2 text-sm text-gray-600">Yes</span>
                            </label>
                          </div>
                        )}
                        
                        {/* Date */}
                        {attr.data_type === 'date' && (
                          <input
                            type="date"
                            required={attr.is_required}
                            value={attributeValues[attr.id] || ''}
                            onChange={(e) => setAttributeValues({ ...attributeValues, [attr.id]: e.target.value })}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          />
                        )}
                        
                        {/* Textarea */}
                        {attr.data_type === 'textarea' && (
                          <textarea
                            required={attr.is_required}
                            value={attributeValues[attr.id] || ''}
                            onChange={(e) => setAttributeValues({ ...attributeValues, [attr.id]: e.target.value })}
                            rows={3}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            placeholder={`Enter ${attr.name.toLowerCase()}`}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Inventory */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Inventory</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Inventory Type *
              </label>
              <select
                required
                value={formData.inventory_type}
                onChange={(e) =>
                  setFormData({ ...formData, inventory_type: e.target.value })
                }
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="SINGLE">Single Item</option>
                <option value="QUANTITY">Track Quantity</option>
                <option value="INFINITE">Infinite Stock</option>
              </select>
              <p className="mt-1 text-xs text-gray-500">
                {formData.inventory_type === 'SINGLE' && 'One-of-a-kind item'}
                {formData.inventory_type === 'QUANTITY' && 'Track stock quantity'}
                {formData.inventory_type === 'INFINITE' && 'Always in stock'}
              </p>
            </div>

            {formData.inventory_type === 'QUANTITY' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Quantity *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={formData.quantity}
                  onChange={(e) =>
                    setFormData({ ...formData, quantity: e.target.value })
                  }
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., 5"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Visibility
              </label>
              <select
                value={formData.visibility}
                onChange={(e) =>
                  setFormData({ ...formData, visibility: e.target.value })
                }
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="active"
                checked={formData.active}
                onChange={(e) =>
                  setFormData({ ...formData, active: e.target.checked })
                }
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="active" className="ml-2 block text-sm text-gray-900">
                Active (visible on site)
              </label>
            </div>
          </div>
        </div>

        {/* Showrooms */}
        {formData.dealer_id && filteredShowrooms.length > 0 && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              Available Showrooms
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Select showrooms where this product is available
            </p>
            <div className="space-y-2">
              {filteredShowrooms.map((showroom) => (
                <div key={showroom.id} className="flex items-center">
                  <input
                    type="checkbox"
                    id={`showroom-${showroom.id}`}
                    checked={selectedShowrooms.includes(showroom.id)}
                    onChange={() => handleShowroomToggle(showroom.id)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label
                    htmlFor={`showroom-${showroom.id}`}
                    className="ml-2 block text-sm text-gray-900"
                  >
                    {showroom.name}
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end space-x-3">
          <Link
            href="/dashboard/products"
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating...' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
}

