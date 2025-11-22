'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { apiClient } from '@/lib/api-client';

interface VendorUser {
  id: string;
  email: string;
  name: string;
  role: string;
  vendorId: string;
  vendor?: {
    id: string;
    name: string;
    slug: string;
    status: string;
    businessType?: string;
    description?: string;
  };
}

interface VendorAuthState {
  user: VendorUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  sessionExpiry: Date | null;
  requiresPasswordChange: boolean;
}

interface VendorAuthContextType extends VendorAuthState {
  login: (email: string, password: string, rememberMe?: boolean) => Promise<{ success: boolean; error?: string; requiresPasswordChange?: boolean }>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<boolean>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
}

const VendorAuthContext = createContext<VendorAuthContextType | undefined>(undefined);

const SESSION_TIMEOUT = 8 * 60 * 60 * 1000; // 8 hours
const EXTENDED_SESSION = 30 * 24 * 60 * 60 * 1000; // 30 days

export const VendorAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<VendorAuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
    sessionExpiry: null,
    requiresPasswordChange: false,
  });

  const router = useRouter();
  const pathname = usePathname();

  const checkAuth = async (): Promise<boolean> => {
    try {
      const response = await apiClient.get('/auth/me');
      const data = response.data;
      // Handle different response structures: { data: user } or { data: { user } } or { user }
      const user = data.data || data.user || data;
      
        
      // Check if user is a vendor owner
      if (user && user.role === 'VENDOR_OWNER' && (user.vendorId || user.ownedVendor || user.vendor)) {
        setAuthState({
          user: {
            ...user,
            vendor: user.ownedVendor || user.vendor, // Use ownedVendor or vendor relation
          },
          isLoading: false,
          isAuthenticated: true,
          sessionExpiry: new Date(Date.now() + SESSION_TIMEOUT),
          requiresPasswordChange: false, // Don't force change on auth check
        });
        return true;
      }

      // Not authenticated or not a vendor
      setAuthState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
        sessionExpiry: null,
        requiresPasswordChange: false,
      });
      return false;
    } catch (error) {
      console.error('Auth check failed:', error);
      setAuthState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
        sessionExpiry: null,
        requiresPasswordChange: false,
      });
      return false;
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await apiClient.post('/auth/change-password', {
        currentPassword,
        newPassword,
      });

      const data = response.data;

      if (data.ok) {
        // Update auth state to remove password change requirement
        setAuthState(prev => ({
          ...prev,
          requiresPasswordChange: false,
        }));
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Failed to change password' };
      }
    } catch (error) {
      console.error('Change password error:', error);
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const login = async (email: string, password: string, rememberMe: boolean = false): Promise<{ success: boolean; error?: string; requiresPasswordChange?: boolean }> => {
    try {
      const response = await apiClient.post('/auth/login', {
        email,
        password,
        rememberMe,
      });

      const data = response.data;

      if (data.ok) {
        const user = data.data?.user || data.user;
        
        // Verify this is a vendor account
        if (user && user.role === 'VENDOR_OWNER' && (user.vendorId || user.ownedVendor)) {
          const sessionDuration = rememberMe ? EXTENDED_SESSION : SESSION_TIMEOUT;
          
          // Check if user is using default password
          const isDefaultPassword = password === 'TempPassword123!';
          
          setAuthState({
            user: {
              ...user,
              vendor: user.ownedVendor || user.vendor, // Use ownedVendor or vendor relation
            },
            isLoading: false,
            isAuthenticated: true,
            sessionExpiry: new Date(Date.now() + sessionDuration),
            requiresPasswordChange: isDefaultPassword,
          });
          
          return { 
            success: true, 
            requiresPasswordChange: isDefaultPassword 
          };
        } else {
          return { success: false, error: 'This account is not associated with a vendor.' };
        }
      } else {
        return { success: false, error: data.error || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setAuthState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
        sessionExpiry: null,
        requiresPasswordChange: false,
      });
      router.push('/vendor/login');
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  // Session timeout check
  useEffect(() => {
    if (authState.sessionExpiry) {
      const timeUntilExpiry = authState.sessionExpiry.getTime() - Date.now();
      
      if (timeUntilExpiry <= 0) {
        logout();
        return;
      }

      const timeoutId = setTimeout(() => {
        logout();
      }, timeUntilExpiry);

      return () => clearTimeout(timeoutId);
    }
  }, [authState.sessionExpiry]);

  return (
    <VendorAuthContext.Provider
      value={{
        ...authState,
        login,
        logout,
        checkAuth,
        changePassword,
      }}
    >
      {children}
    </VendorAuthContext.Provider>
  );
};

export const useVendorAuth = () => {
  const context = useContext(VendorAuthContext);
  if (context === undefined) {
    throw new Error('useVendorAuth must be used within a VendorAuthProvider');
  }
  return context;
};

export default VendorAuthProvider;
