'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { ModernNavbar } from '@/components/storefront/modern-navbar';
import { Footer } from '@/components/storefront/footer';
import { CartSidebar } from '@/components/cart/cart-sidebar';
import { CartSidebarProvider, useCartSidebar } from '@/contexts/cart-sidebar-context';
import { SearchProvider, useSearch } from '@/contexts/search-context';
import { SettingsProvider } from '@/contexts/settings-context';

function LayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isVendorPage = pathname?.startsWith('/vendor/');
  const isCheckoutPage = pathname?.startsWith('/checkout');
  const isProductsPage = pathname === '/products';
  
  const { isOpen, openSidebar, closeSidebar } = useCartSidebar();
  const { setSearchVisible } = useSearch();
  
  // Update search visibility based on current page
  React.useEffect(() => {
    setSearchVisible(isProductsPage);
  }, [isProductsPage, setSearchVisible]);

  return (
    <div className="min-h-screen bg-background">
      {!isVendorPage && !isCheckoutPage && (
        <ModernNavbar onCartClick={openSidebar} />
      )}
      <main>{children}</main>
      {!isVendorPage && !isCheckoutPage && <Footer />}
      
      {/* Global Cart Sidebar */}
      <CartSidebar 
        isOpen={isOpen} 
        onClose={closeSidebar} 
      />
    </div>
  );
}

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SettingsProvider>
      <SearchProvider>
        <CartSidebarProvider>
          <LayoutContent>{children}</LayoutContent>
        </CartSidebarProvider>
      </SearchProvider>
    </SettingsProvider>
  );
}
