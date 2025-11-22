'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useAdminAuth } from '@/contexts/admin-auth-context';
import {
  Home,
  BarChart3,
  Users,
  Store,
  Package,
  ShoppingBag,
  MessageSquare,
  CreditCard,
  Percent,
  FileText,
  ShieldCheck,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Mail
} from 'lucide-react';

const navigationItems = [
  {
    title: 'Dashboard',
    icon: Home,
    href: '/admin',
    active: false
  },
  {
    title: 'Analytics',
    icon: BarChart3,
    href: '/admin/analytics',
    active: false
  },
  {
    title: 'Vendors',
    icon: Store,
    href: '/admin/vendors',
    active: false
  },
  {
    title: 'Customers',
    icon: Users,
    href: '/admin/customers',
    active: false
  },
  {
    title: 'Products',
    icon: Package,
    href: '/admin/products',
    active: false
  },
  {
    title: 'Orders',
    icon: ShoppingBag,
    href: '/admin/orders',
    active: false
  },
  {
    title: 'Payments',
    icon: CreditCard,
    href: '/admin/payments',
    active: false
  },
  {
    title: 'Commission',
    icon: Percent,
    href: '/admin/commission',
    active: false
  },
  {
    title: 'Reviews',
    icon: MessageSquare,
    href: '/admin/reviews',
    active: false
  },
  {
    title: 'Email Templates',
    icon: Mail,
    href: '/admin/email-templates',
    active: false
  },
  {
    title: 'Reports',
    icon: FileText,
    href: '/admin/reports',
    active: false
  },
  {
    title: 'Security',
    icon: ShieldCheck,
    href: '/admin/security',
    active: false
  },
  {
    title: 'Settings',
    icon: Settings,
    href: '/admin/settings',
    active: false
  }
];

interface AdminSidebarProps {
  children: React.ReactNode;
}

export default function AdminSidebar({ children }: AdminSidebarProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAdminAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isActiveRoute = (href: string) => {
    if (href === '/admin') {
      return pathname === '/admin';
    }
    return pathname?.startsWith(href);
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    
    setIsLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsLoggingOut(false);
    }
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
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-bold">MS</span>
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">My Store</h1>
                <p className="text-xs text-gray-500">Admin Panel</p>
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
                    flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors
                    ${isActive 
                      ? 'bg-blue-50 text-blue-700 border border-blue-200' 
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }
                  `}
                >
                  <item.icon className={`h-5 w-5 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                  <span>{item.title}</span>
                </Link>
              );
            })}
          </nav>

          {/* User section */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">SA</span>
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-900">
                  {user?.name || 'Super Admin'}
                </div>
                <div className="text-xs text-gray-500">{user?.email || 'admin@bazario.com'}</div>
              </div>
              <ChevronDown className="h-4 w-4 text-gray-400" />
            </div>
            <button 
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="flex items-center space-x-3 px-3 py-2 w-full text-left rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <LogOut className={`h-5 w-5 text-gray-400 ${isLoggingOut ? 'animate-spin' : ''}`} />
              <span>{isLoggingOut ? 'Signing out...' : 'Sign Out'}</span>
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
