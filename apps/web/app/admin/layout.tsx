'use client';

import { usePathname } from 'next/navigation';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminAuthGuard from '@/components/admin/AdminAuthGuard';
import { AdminAuthProvider } from '@/contexts/admin-auth-context';
import { SettingsProvider } from '@/contexts/settings-context';
import { ToastProvider } from '@/contexts/toast-context';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  
  // Don't wrap login page with sidebar and auth guard
  if (pathname === '/admin/login') {
    return (
      <AdminAuthProvider>
        <ToastProvider>
          {children}
        </ToastProvider>
      </AdminAuthProvider>
    );
  }

  return (
    <AdminAuthProvider>
      <ToastProvider>
        <AdminAuthGuard>
          <SettingsProvider>
            <AdminSidebar>
              {children}
            </AdminSidebar>
          </SettingsProvider>
        </AdminAuthGuard>
      </ToastProvider>
    </AdminAuthProvider>
  );
}
