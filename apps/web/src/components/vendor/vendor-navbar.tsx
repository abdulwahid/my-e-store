'use client';

import { useState } from 'react';
import { 
  Bell, 
  Search, 
  User, 
  Store,
  Menu,
  Settings,
  LogOut,
  HelpCircle
} from 'lucide-react';
import { Button } from '@my-store/ui';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import * as Avatar from '@radix-ui/react-avatar';

export function VendorNavbar() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between">
      {/* Left side */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="sm" className="lg:hidden">
          <Menu className="h-5 w-5" />
        </Button>
        
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-600 rounded-lg">
            <Store className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Vendor Dashboard</h1>
            <p className="text-sm text-gray-500">Bazario</p>
          </div>
        </div>
      </div>

      {/* Center - Search */}
      <div className="hidden md:flex flex-1 max-w-lg mx-8">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search products, orders, customers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center space-x-4">
        {/* Notifications */}
        <Button variant="ghost" size="sm" className="relative">
          <Bell className="h-5 w-5" />
          <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
            3
          </span>
        </Button>

        {/* Profile Dropdown */}
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <Button variant="ghost" className="flex items-center space-x-2 px-2">
              <Avatar.Root className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center">
                <Avatar.Image src="" alt="Profile" />
                <Avatar.Fallback className="text-sm font-medium text-gray-600">
                  VS
                </Avatar.Fallback>
              </Avatar.Root>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-gray-900">Vendor Store</p>
                <p className="text-xs text-gray-500">vendor@mail.com</p>
              </div>
            </Button>
          </DropdownMenu.Trigger>

          <DropdownMenu.Portal>
            <DropdownMenu.Content
              className="min-w-[200px] bg-white rounded-lg shadow-lg border border-gray-200 p-2 z-50"
              sideOffset={5}
            >
              <DropdownMenu.Item className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md cursor-pointer">
                <User className="h-4 w-4" />
                <span>Profile</span>
              </DropdownMenu.Item>
              
              <DropdownMenu.Item className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md cursor-pointer">
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </DropdownMenu.Item>
              
              <DropdownMenu.Item className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md cursor-pointer">
                <HelpCircle className="h-4 w-4" />
                <span>Help & Support</span>
              </DropdownMenu.Item>
              
              <DropdownMenu.Separator className="h-px bg-gray-200 my-2" />
              
              <DropdownMenu.Item 
                className="flex items-center space-x-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
                onClick={() => window.location.href = '/sign-in'}
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  );
}


