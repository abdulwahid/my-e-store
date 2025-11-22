'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAdminAuth } from '@/contexts/admin-auth-context';
import { Shield, AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface AdminAuthGuardProps {
  children: React.ReactNode;
}

export default function AdminAuthGuard({ children }: AdminAuthGuardProps) {
  const { isAuthenticated, isLoading, user, checkSession, refreshAuth, logout } = useAdminAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/admin/login');
    }
  }, [isAuthenticated, isLoading, router]);

  // Check session validity
  useEffect(() => {
    if (isAuthenticated && !checkSession()) {
      setSessionError('Your session has expired. Please sign in again.');
      setTimeout(() => logout(), 3000);
    }
  }, [isAuthenticated, checkSession, logout]);

  // Auto-refresh auth on visibility change
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isAuthenticated) {
        refreshAuth();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isAuthenticated, refreshAuth]);

  const handleRefreshAuth = async () => {
    setIsRefreshing(true);
    setSessionError(null);
    try {
      await refreshAuth();
    } catch (error) {
      setSessionError('Failed to refresh authentication. Please sign in again.');
    } finally {
      setIsRefreshing(false);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-lg font-semibold text-gray-900">Verifying Authentication</h2>
          <p className="text-gray-600">Please wait while we verify your access...</p>
        </div>
      </div>
    );
  }

  // Not authenticated - redirect to login (handled by useEffect above)
  if (!isAuthenticated) {
    return null;
  }

  // Session error
  if (sessionError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full p-6">
          <Alert className="border-red-200 bg-red-50 mb-4">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              {sessionError}
            </AlertDescription>
          </Alert>
          <div className="flex space-x-3">
            <Button 
              onClick={handleRefreshAuth}
              disabled={isRefreshing}
              variant="outline"
              className="flex-1"
            >
              {isRefreshing ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Refreshing...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Retry
                </>
              )}
            </Button>
            <Button 
              onClick={() => router.push('/admin/login')}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              Sign In Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Render admin content if authenticated
  return <>{children}</>;
}
