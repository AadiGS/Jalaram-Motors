'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  FolderTree,
  Package,
  Users,
  Building2,
  Flag,
  Settings,
  LogOut,
  Loader2
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

export const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['SUPER_ADMIN', 'ADMIN', 'USER'] },
  { name: 'Categories', href: '/dashboard/categories', icon: FolderTree, roles: ['SUPER_ADMIN', 'ADMIN', 'USER'] },
  { name: 'Products', href: '/dashboard/products', icon: Package, roles: ['SUPER_ADMIN', 'ADMIN', 'USER'] },
  { name: 'Dealers', href: '/dashboard/dealers', icon: Building2, roles: ['SUPER_ADMIN', 'ADMIN', 'USER'] },
  { name: 'Users', href: '/dashboard/users', icon: Users, roles: ['SUPER_ADMIN', 'ADMIN'] },
  { name: 'Flags', href: '/dashboard/flags', icon: Flag, roles: ['SUPER_ADMIN', 'ADMIN', 'USER'] },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings, roles: ['SUPER_ADMIN', 'ADMIN', 'USER'] },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [navigatingTo, setNavigatingTo] = useState<string | null>(null);

  // Clear loading state when navigation completes
  useEffect(() => {
    setNavigatingTo(null);
  }, [pathname]);

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  return (
    <div className="hidden lg:flex lg:flex-col lg:w-64 bg-gray-900 text-white">
      <div className="flex items-center justify-center h-16 bg-gray-800">
        <h1 className="text-xl font-bold">Catalog Admin</h1>
      </div>

      <div className="flex-1 overflow-y-auto">
        <nav className="px-2 py-4 space-y-1">
          {navigation.map((item) => {
            if (user && item.roles.includes(user.role)) {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              const isLoading = navigatingTo === item.href;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => {
                    if (!isActive) setNavigatingTo(item.href);
                  }}
                  className={`flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors ${
                    isActive
                      ? 'bg-gray-800 text-white'
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  {isLoading
                    ? <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                    : <Icon className="mr-3 h-5 w-5" />
                  }
                  {item.name}
                  {isLoading && (
                    <span className="ml-auto text-xs text-gray-400">Loading...</span>
                  )}
                </Link>
              );
            }
            return null;
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center mb-4">
          <div className="flex-1">
            <p className="text-sm font-medium">{user?.name}</p>
            <p className="text-xs text-gray-400">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center w-full px-4 py-2 text-sm font-medium text-gray-300 hover:bg-gray-800 hover:text-white rounded-md transition-colors"
        >
          <LogOut className="mr-3 h-5 w-5" />
          Logout
        </button>
      </div>
    </div>
  );
}

