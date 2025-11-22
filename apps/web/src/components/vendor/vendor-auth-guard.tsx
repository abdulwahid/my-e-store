'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useVendorAuth } from '@/contexts/vendor-auth-context';
import { Loader2 } from 'lucide-react';

interface VendorAuthGuardProps {
  children: React.ReactNode;
}

export const VendorAuthGuard: React.FC<VendorAuthGuardProps> = ({ children }) => {
  const { isAuthenticated, isLoading, user, requiresPasswordChange } = useVendorAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        // Redirect to vendor login if not authenticated
        router.push('/vendor/login');
      } else if (requiresPasswordChange && pathname !== '/vendor/login') {
        // Only redirect to login page for password change if not already on login page
        router.push('/vendor/login');
      } else if (user?.vendor?.status === 'SUSPENDED') {
        // Redirect to suspended page if vendor is suspended
        router.push('/vendor/suspended');
      }
    }
  }, [isAuthenticated, isLoading, user, requiresPasswordChange, router, pathname]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Verifying Authentication</h2>
          <p className="text-gray-600">Please wait while we verify your access...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || (requiresPasswordChange && pathname !== '/vendor/login')) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">
            {requiresPasswordChange ? 'Password change required...' : 'Redirecting to login...'}
          </p>
        </div>
      </div>
    );
  }

  if (user?.vendor?.status === 'SUSPENDED') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="bg-red-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Account Suspended</h2>
          <p className="text-gray-600 mb-4">
            Your vendor account has been suspended. Please contact support for assistance.
          </p>
          <button
            onClick={() => window.location.href = 'mailto:support@bazario.com'}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Contact Support
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default VendorAuthGuard;
