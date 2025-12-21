'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import ProductMediaManager from '@/components/ProductMediaManager';
import ProductFlagManager from '@/components/ProductFlagManager';

export default function ProductMediaTagsPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;
  const handleFinish = () => {    router.push('/dashboard/products');
  };

  const handleSkip = () => {    if (confirm('Skip adding photos and tags? You can add them later by editing the product.')) {
      router.push('/dashboard/products');
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <Link
          href="/dashboard/products"
          className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Products
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">Add Photos & Tags</h1>
        <p className="mt-2 text-gray-600">Upload product images and assign tags to complete your listing</p>
      </div>

      {/* Step Indicator */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-5 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <div className="flex items-center">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-green-500 text-white font-semibold text-sm">
                ✓
              </div>
              <span className="ml-3 text-sm font-medium text-green-900">Basic Info</span>
            </div>
            <svg className="h-5 w-5 text-green-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
            <div className="flex items-center">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-600 text-white font-semibold text-sm">
                2
              </div>
              <span className="ml-3 text-sm font-medium text-blue-900">Photos & Tags</span>
            </div>
          </div>
          <div className="text-xs text-blue-700 bg-blue-100 px-3 py-1 rounded-full">
            Step 2 of 2
          </div>
        </div>
      </div>

      {/* Success Message */}
      <div className="bg-green-50 border-l-4 border-green-400 p-4 mb-6">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-green-800">
              Product Created Successfully!
            </h3>
            <div className="mt-2 text-sm text-green-700">
              <p>
                Your product has been saved. Now add photos and tags to make it stand out!
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {/* Product Media Section */}
        <div className="bg-white shadow-lg rounded-lg p-6 border-2 border-gray-200">
          <div className="flex items-center mb-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 text-blue-600 mr-3">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Product Photos & Videos
              </h2>
              <p className="text-sm text-gray-600">
                Upload images and videos to showcase your product
              </p>
            </div>
          </div>
          <ProductMediaManager productId={productId} />
        </div>

        {/* Product Flags Section */}
        <div className="bg-white shadow-lg rounded-lg p-6 border-2 border-gray-200">
          <div className="flex items-center mb-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-purple-100 text-purple-600 mr-3">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Product Tags & Flags
              </h2>
              <p className="text-sm text-gray-600">
                Add tags like "Featured", "New Arrival", "Best Seller", etc.
              </p>
            </div>
          </div>
          <ProductFlagManager productId={productId} />
        </div>

        {/* Action Buttons */}
        <div className="bg-white shadow rounded-lg p-6 border-t-4 border-blue-500">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handleSkip}
              className="px-6 py-3 border border-gray-300 rounded-md text-base font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
            >
              Skip for Now
            </button>
            <button
              type="button"
              onClick={handleFinish}
              className="px-8 py-3 border border-transparent rounded-md text-base font-medium text-white bg-green-600 hover:bg-green-700 transition-colors flex items-center shadow-lg"
            >
              <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Save & Finish
            </button>
          </div>
          <p className="mt-3 text-sm text-gray-500 text-center">
            You can always edit photos and tags later from the product edit page
          </p>
        </div>
      </div>
    </div>
  );
}

