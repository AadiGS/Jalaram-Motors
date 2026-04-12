'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Package, FolderTree, Building2, Users } from 'lucide-react';
import api from '@/lib/api';

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [stats, setStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
      
      // Fetch stats based on user role
      const promises = [
        api.get('/products'),
        api.get('/categories'),
        api.get('/dealers'),
      ];
      
      // Only fetch admin users if user is ADMIN
      if (isAdmin) {
        promises.push(api.get('/admin-users'));
      }
      
      const results = await Promise.all(promises);
      const [productsRes, categoriesRes, dealersRes, usersRes] = results;

      const statsData = [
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
      ];
      
      // Only add admin users stat for ADMIN role
      if (isAdmin && usersRes) {
        statsData.push({ 
          name: 'Admin Users', 
          value: usersRes.data.data?.length?.toString() || '0', 
          icon: Users, 
          color: 'bg-orange-500' 
        });
      }
      
      setStats(statsData);
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Welcome back, {user?.name}!
        </h1>
        <p className="mt-1 sm:mt-2 text-sm sm:text-base text-gray-600">
          Here's what's happening with your catalog today.
        </p>
      </div>

      {loading || stats.length === 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white overflow-hidden shadow rounded-lg animate-pulse">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0 rounded-md p-3 bg-gray-200 w-12 h-12"></div>
                  <div className="ml-5 w-0 flex-1">
                    <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                    <div className="h-8 bg-gray-200 rounded w-16"></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={`grid grid-cols-1 gap-6 sm:grid-cols-2 ${stats.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
          {stats.map((stat: any, index: number) => {
            const Icon = stat.icon;
            // Dynamic links based on stat name
            const getLink = (name: string) => {
              if (name.includes('Products')) return '/dashboard/products';
              if (name.includes('Categories')) return '/dashboard/categories';
              if (name.includes('Dealers')) return '/dashboard/dealers';
              if (name.includes('Admin Users')) return '/dashboard/users';
              return '/dashboard';
            };
            
            return (
              <div
                key={stat.name}
                onClick={() => router.push(getLink(stat.name))}
                className="bg-white overflow-hidden shadow rounded-lg cursor-pointer hover:shadow-lg transition-shadow"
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
      )}

      <div className="mt-8 bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          Quick Actions
        </h2>
        <div className={`grid grid-cols-1 gap-4 ${(user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
          <button 
            onClick={() => router.push('/dashboard/products/new')}
            className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
          >
            <Package className="h-4 w-4 mr-2" />
            Add Product
          </button>
          <button 
            onClick={() => router.push('/dashboard/categories')}
            className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 transition-colors"
          >
            <FolderTree className="h-4 w-4 mr-2" />
            Add Category
          </button>
          {(user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') && (
            <button 
              onClick={() => router.push('/dashboard/dealers')}
              className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 transition-colors"
            >
              <Building2 className="h-4 w-4 mr-2" />
              Add Dealer
            </button>
          )}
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

