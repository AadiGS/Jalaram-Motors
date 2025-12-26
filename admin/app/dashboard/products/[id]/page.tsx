'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import api from '@/lib/api';
import Link from 'next/link';
import ProductMediaManager from '@/components/ProductMediaManager';
import ProductFlagManager from '@/components/ProductFlagManager';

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

interface ProductAttribute {
  id: string;
  product_id: string;
  attribute_id: string;
  value: string;
}

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
    emi_not_available: false,
  });

  useEffect(() => {
    fetchData();
  }, [productId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [productRes, categoriesRes, dealersRes, showroomsRes] = await Promise.all([
        api.get(`/products/${productId}`),
        api.get('/categories'),
        api.get('/dealers'),
        api.get('/showrooms'),
      ]);

      const product = productRes.data.data;
      
      setFormData({
        title: product.title || '',
        sku: product.sku || '',
        category_id: product.category_id || '',
        dealer_id: product.dealer_id || '',
        mrp: product.mrp?.toString() || '',
        price: product.price?.toString() || '',
        discounted_price: product.discounted_price?.toString() || '',
        short_description: product.short_description || '',
        long_description: product.long_description || '',
        inventory_type: product.inventory_type || 'SINGLE',
        quantity: product.quantity?.toString() || '',
        visibility: product.visibility || 'public',
        active: product.active !== undefined ? product.active : true,
        emi_not_available: product.emi_not_available || false,
      });

      setCategories(categoriesRes.data.data || []);
      setDealers(dealersRes.data.data || []);
      setShowrooms(showroomsRes.data.data || []);

      // Set selected showrooms
      if (product.showrooms && Array.isArray(product.showrooms)) {
        setSelectedShowrooms(product.showrooms.map((s: any) => s.id));
      }

      // Fetch and set attributes
      if (product.category_id) {
        await fetchCategoryAttributes(product.category_id, product.attributes || []);
      }
    } catch (error: any) {
      console.error('Failed to fetch product:', error);
      alert('Failed to load product');
      router.push('/dashboard/products');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategoryAttributes = async (categoryId: string, existingAttributes: ProductAttribute[] = []) => {
    if (!categoryId) {
      setAttributeHierarchy([]);
      setAttributeValues({});
      return;
    }

    try {
      const response = await api.get(`/categories/${categoryId}/attributes/hierarchy`);
      const hierarchy = response.data.data || [];
      setAttributeHierarchy(hierarchy);
      
      // Initialize attribute values from existing product attributes
      const initialValues: Record<string, string> = {};
      hierarchy.forEach((level: AttributeHierarchy) => {
        level.attributes.forEach((attr) => {
          const existingAttr = existingAttributes.find((ea: ProductAttribute) => ea.attribute_id === attr.id);
          initialValues[attr.id] = existingAttr ? existingAttr.value : '';
        });
      });
      setAttributeValues(initialValues);
    } catch (error) {
      console.error('Failed to fetch category attributes:', error);
      setAttributeHierarchy([]);
    }
  };

  const handleCategoryChange = (categoryId: string) => {
    setFormData({ ...formData, category_id: categoryId });
    fetchCategoryAttributes(categoryId);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      // Validate required attributes
      const requiredAttributes = attributeHierarchy.flatMap(level => 
        level.attributes.filter(attr => attr.is_required)
      );
      
      for (const attr of requiredAttributes) {
        if (!attributeValues[attr.id] || attributeValues[attr.id].trim() === '') {
          alert(`Please fill in required attribute: ${attr.name}`);
          setSaving(false);
          return;
        }
      }

      // Prepare attributes array
      const attributes = Object.entries(attributeValues)
        .filter(([_, value]) => value && value.trim() !== '')
        .map(([attribute_id, value]) => ({ attribute_id, value: value.trim() }));

      // Update product with attributes
      const productData = {
        ...formData,
        mrp: formData.mrp ? parseFloat(formData.mrp) : null,
        price: formData.price || null, // Keep as string for alphanumeric support
        discounted_price: formData.discounted_price || null, // Keep as string for alphanumeric support
        quantity: formData.quantity ? parseInt(formData.quantity, 10) : null,
        attributes,
      };

      await api.put(`/products/${productId}`, productData);

      // Update showrooms (always call to clear/update assignments)
      await api.post(`/products/${productId}/showrooms`, {
        showroomIds: selectedShowrooms,
      });

      alert('Product updated successfully!');
      router.push('/dashboard/products');
    } catch (error: any) {
      console.error('Failed to update product:', error);
      alert(error.response?.data?.message || 'Failed to update product');
    } finally {
      setSaving(false);
    }
  };

  const getFilteredShowrooms = () => {
    if (!formData.dealer_id) return [];
    return showrooms.filter(s => s.dealer_id === formData.dealer_id);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading product...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <Link
        href="/dashboard/products"
        className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Products
      </Link>

      <h1 className="text-3xl font-bold text-gray-900 mb-8">Edit Product</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700">
                Product Title *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">SKU</label>
              <input
                type="text"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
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
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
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
                onChange={(e) => setFormData({ ...formData, dealer_id: e.target.value })}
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

            <div>
              <label className="block text-sm font-medium text-gray-700">
                MRP (₹)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.mrp}
                onChange={(e) => setFormData({ ...formData, mrp: e.target.value })}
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
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., 25000 or Contact for Price"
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
                onChange={(e) => setFormData({ ...formData, discounted_price: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., 20000 or Best Offer"
              />
              <p className="mt-1 text-xs text-gray-500">
                💡 <strong>Tip:</strong> If discounted price is different from price, it will be shown with strikethrough on original price
              </p>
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
                        
                        {attr.data_type === 'text' && (
                          <input
                            type="text"
                            value={attributeValues[attr.id] || ''}
                            onChange={(e) => setAttributeValues({ ...attributeValues, [attr.id]: e.target.value })}
                            required={attr.is_required}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          />
                        )}

                        {attr.data_type === 'number' && (
                          <input
                            type="number"
                            step="any"
                            value={attributeValues[attr.id] || ''}
                            onChange={(e) => setAttributeValues({ ...attributeValues, [attr.id]: e.target.value })}
                            required={attr.is_required}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          />
                        )}

                        {attr.data_type === 'dropdown' && (
                          <select
                            value={attributeValues[attr.id] || ''}
                            onChange={(e) => setAttributeValues({ ...attributeValues, [attr.id]: e.target.value })}
                            required={attr.is_required}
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

                        {attr.data_type === 'boolean' && (
                          <div className="mt-2">
                            <label className="inline-flex items-center">
                              <input
                                type="checkbox"
                                checked={attributeValues[attr.id] === 'true'}
                                onChange={(e) => setAttributeValues({ ...attributeValues, [attr.id]: e.target.checked ? 'true' : 'false' })}
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                              />
                              <span className="ml-2 text-sm text-gray-700">Yes</span>
                            </label>
                          </div>
                        )}

                        {attr.data_type === 'date' && (
                          <input
                            type="date"
                            value={attributeValues[attr.id] || ''}
                            onChange={(e) => setAttributeValues({ ...attributeValues, [attr.id]: e.target.value })}
                            required={attr.is_required}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          />
                        )}

                        {attr.data_type === 'textarea' && (
                          <textarea
                            value={attributeValues[attr.id] || ''}
                            onChange={(e) => setAttributeValues({ ...attributeValues, [attr.id]: e.target.value })}
                            required={attr.is_required}
                            rows={3}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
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

        {/* Description */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Description</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Short Description
              </label>
              <textarea
                rows={3}
                value={formData.short_description}
                onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Long Description
              </label>
              <textarea
                rows={6}
                value={formData.long_description}
                onChange={(e) => setFormData({ ...formData, long_description: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Product Media */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Product Media
          </h2>
          <ProductMediaManager productId={productId} />
        </div>

        {/* Product Flags */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Product Flags & Tags
          </h2>
          <ProductFlagManager productId={productId} />
        </div>

        {/* Inventory & Showrooms */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Inventory & Availability
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Inventory Type *
              </label>
              <select
                required
                value={formData.inventory_type}
                onChange={(e) => setFormData({ ...formData, inventory_type: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="SINGLE">Single Item</option>
                <option value="MULTIPLE">Multiple Items</option>
              </select>
            </div>

            {formData.inventory_type === 'MULTIPLE' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Quantity
                </label>
                <input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Visibility *
              </label>
              <select
                required
                value={formData.visibility}
                onChange={(e) => setFormData({ ...formData, visibility: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </div>

            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Active</span>
              </label>
            </div>

            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.emi_not_available}
                  onChange={(e) => setFormData({ ...formData, emi_not_available: e.target.checked })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">EMI Not Available</span>
              </label>
            </div>

            {formData.dealer_id && (
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Available at Showrooms
                </label>
                <div className="space-y-2 max-h-40 overflow-y-auto border border-gray-300 rounded-md p-3">
                  {getFilteredShowrooms().length === 0 ? (
                    <p className="text-sm text-gray-500">No showrooms available for this dealer</p>
                  ) : (
                    getFilteredShowrooms().map((showroom) => (
                      <label key={showroom.id} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedShowrooms.includes(showroom.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedShowrooms([...selectedShowrooms, showroom.id]);
                            } else {
                              setSelectedShowrooms(selectedShowrooms.filter(id => id !== showroom.id));
                            }
                          }}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-700">{showroom.name}</span>
                      </label>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end space-x-3">
          <Link
            href="/dashboard/products"
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Update Product'}
          </button>
        </div>
      </form>
    </div>
  );
}

