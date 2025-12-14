'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { Package, FolderTree, Building2, Users } from 'lucide-react';
import api from '@/lib/api';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState([
    { name: 'Total Products', value: '0', icon: Package, color: 'bg-blue-500' },
    { name: 'Categories', value: '0', icon: FolderTree, color: 'bg-green-500' },
    { name: 'Dealers', value: '0', icon: Building2, color: 'bg-purple-500' },
    { name: 'Users', value: '0', icon: Users, color: 'bg-orange-500' },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [productsRes, categoriesRes, dealersRes, usersRes] = await Promise.all([
        api.get('/products'),
        api.get('/categories'),
        api.get('/dealers'),
        api.get('/users'),
      ]);

      setStats([
        { 
          name: 'Total Products', 
          value: productsRes.data.pagination?.total?.toString() || productsRes.data.data?.length?.toString() || '0', 
          icon: Package, 
          color: 'bg-blue-500' 
        },
        { 
          name: 'Categories', 
          value: categoriesRes.data.data?.length?.toString() || '0', 
          icon: FolderTree, 
          color: 'bg-green-500' 
        },
        { 
          name: 'Dealers', 
          value: dealersRes.data.data?.length?.toString() || '0', 
          icon: Building2, 
          color: 'bg-purple-500' 
        },
        { 
          name: 'Users', 
          value: usersRes.data.data?.length?.toString() || '0', 
          icon: Users, 
          color: 'bg-orange-500' 
        },
      ]);
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.name}!
        </h1>
        <p className="mt-2 text-gray-600">
          Here's what's happening with your catalog today.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.name}
              className="bg-white overflow-hidden shadow rounded-lg"
            >
              <div className="p-5">
                <div className="flex items-center">
                  <div className={`flex-shrink-0 rounded-md p-3 ${stat.color}`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        {stat.name}
                      </dt>
                      <dd className="text-3xl font-semibold text-gray-900">
                        {stat.value}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <button className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
            Add Product
          </button>
          <button className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700">
            Add Category
          </button>
          <button className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700">
            Add Dealer
          </button>
        </div>
      </div>

      <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <h3 className="text-sm font-medium text-yellow-800 mb-2">
          🚀 Getting Started
        </h3>
        <ul className="text-sm text-yellow-700 space-y-1">
          <li>• Create categories for your products</li>
          <li>• Add dealers and showrooms</li>
          <li>• Start adding products to your catalog</li>
          <li>• Configure flags and attributes</li>
        </ul>
      </div>
    </div>
  );
}

