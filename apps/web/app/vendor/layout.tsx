'use client';

import { usePathname } from 'next/navigation';
import { VendorAuthProvider } from '@/contexts/vendor-auth-context';
import VendorAuthGuard from '@/components/vendor/vendor-auth-guard';
import VendorSidebar from '@/components/vendor/VendorSidebar';

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Don't apply auth guard to public pages (login, forgot password, reset password)
  const isPublicPage = [
    '/vendor/login',
    '/vendor/forgot-password', 
    '/vendor/reset-password'
  ].includes(pathname) || pathname?.startsWith('/vendor/reset-password');
  
  if (isPublicPage) {
    return (
      <VendorAuthProvider>
        {children}
      </VendorAuthProvider>
    );
  }

  return (
    <VendorAuthProvider>
      <VendorAuthGuard>
        <VendorSidebar>
          {children}
        </VendorSidebar>
      </VendorAuthGuard>
    </VendorAuthProvider>
  );
}
