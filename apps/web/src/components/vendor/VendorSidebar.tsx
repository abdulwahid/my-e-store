'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  Home,
  Package,
  ShoppingBag,
  BarChart3,
  Users,
  Settings,
  Store,
  Truck,
  CreditCard,
  MessageSquare,
  Tag,
  FileText,
  LogOut,
  Menu,
  X,
  ChevronDown,
  TrendingUp
} from 'lucide-react';
import { useVendorAuth } from '@/contexts/vendor-auth-context';
import { useVendorStats } from '@/hooks/use-vendor-stats';

const getNavigationItems = (stats: any) => [
  {
    title: 'Dashboard',
    icon: Home,
    href: '/vendor',
    active: false
  },
  {
    title: 'Products',
    icon: Package,
    href: '/vendor/products',
    active: false,
    badge: stats?.totalProducts ? stats.totalProducts.toString() : undefined
  },
  {
    title: 'Orders',
    icon: ShoppingBag,
    href: '/vendor/orders',
    active: false,
    badge: stats?.pendingOrders && stats.pendingOrders > 0 ? stats.pendingOrders.toString() : undefined
  },
  {
    title: 'Analytics',
    icon: BarChart3,
    href: '/vendor/analytics',
    active: false
  },
  {
    title: 'Customers',
    icon: Users,
    href: '/vendor/customers',
    active: false
  },
  {
    title: 'Shipping',
    icon: Truck,
    href: '/vendor/shipping',
    active: false
  },
  {
    title: 'Payments',
    icon: CreditCard,
    href: '/vendor/payments',
    active: false
  },
  {
    title: 'Discounts',
    icon: Tag,
    href: '/vendor/discounts',
    active: false
  },
  {
    title: 'Reviews',
    icon: MessageSquare,
    href: '/vendor/reviews',
    active: false
  },
  {
    title: 'Reports',
    icon: FileText,
    href: '/vendor/reports',
    active: false
  },
  {
    title: 'Settings',
    icon: Settings,
    href: '/vendor/settings',
    active: false
  }
];

interface VendorSidebarProps {
  children: React.ReactNode;
}

export default function VendorSidebar({ children }: VendorSidebarProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useVendorAuth();
  const { stats, isLoading: statsLoading } = useVendorStats();
  
  const navigationItems = getNavigationItems(stats);

  const isActiveRoute = (href: string) => {
    if (href === '/vendor') {
      return pathname === '/vendor';
    }
    return pathname?.startsWith(href);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Store className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">
                  {user?.vendor?.name || 'Store'}
                </h1>
                <p className="text-xs text-gray-500">Vendor Dashboard</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 rounded-lg hover:bg-gray-100"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            {navigationItems.map((item) => {
              const isActive = isActiveRoute(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors
                    ${isActive 
                      ? 'bg-blue-50 text-blue-700 border border-blue-200' 
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }
                  `}
                >
                  <div className="flex items-center space-x-3">
                    <item.icon className={`h-5 w-5 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                    <span>{item.title}</span>
                  </div>
                  {item.badge && (
                    <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Store Performance */}
          <div className="p-4 mx-4 mb-4 bg-gradient-to-r from-green-500 to-blue-600 rounded-lg text-white">
            <div className="flex items-center space-x-2 mb-2">
              <TrendingUp className="h-4 w-4" />
              <span className="text-sm font-medium">Store Performance</span>
            </div>
            {statsLoading ? (
              <div className="text-xs text-green-100 mb-3">Loading...</div>
            ) : (
              <>
                <div className="text-xs text-green-100 mb-3">
                  {stats?.revenueGrowth 
                    ? `Revenue ${stats.revenueGrowth > 0 ? 'up' : 'down'} ${Math.abs(stats.revenueGrowth).toFixed(1)}% this month`
                    : 'Performance data available'
                  }
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <div className="text-green-100">Sales</div>
                    <div className="font-semibold">
                      PKR {stats?.revenue ? (stats.revenue / 1000).toFixed(1) + 'k' : '0'}
                    </div>
                  </div>
                  <div>
                    <div className="text-green-100">Orders</div>
                    <div className="font-semibold">{stats?.totalOrders || 0}</div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* User section */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 mb-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">
                  {user?.vendor?.name?.charAt(0) || user?.name?.charAt(0) || 'V'}
                </span>
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-900">
                  {user?.vendor?.name || user?.name || 'Vendor'}
                </div>
                <div className="text-xs text-gray-500">{user?.email || 'vendor@store.com'}</div>
              </div>
              <ChevronDown className="h-4 w-4 text-gray-400" />
            </div>
            <button 
              onClick={logout}
              className="flex items-center space-x-3 px-3 py-2 w-full text-left rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            >
              <LogOut className="h-5 w-5 text-gray-400" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
        {/* Mobile header */}
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <Menu className="h-6 w-6 text-gray-600" />
          </button>
        </div>

        {/* Page content */}
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
