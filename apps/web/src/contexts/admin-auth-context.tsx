   'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { User } from '@/entities/User';
import { apiClient } from '@/lib/api-client';

interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

interface AuthState {
  user: AdminUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  sessionExpiry: Date | null;
}

interface AdminAuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  checkSession: () => boolean;
  extendSession: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

// Session timeout (15 minutes of inactivity)
const SESSION_TIMEOUT = 15 * 60 * 1000;
const SESSION_WARNING_TIME = 2 * 60 * 1000; // Warn 2 minutes before expiry

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
    sessionExpiry: null,
  });
  
  const router = useRouter();
  const [sessionWarningShown, setSessionWarningShown] = useState(false);

  // Check if user is authenticated
  const checkAuth = useCallback(async () => {
    try {
      const response = await fetch('/api/auth/me', {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        const user = data.data?.user || data.user; // Handle both response formats
        if (user && user.role === 'SUPER_ADMIN') {
          setAuthState({
            user: user,
            isLoading: false,
            isAuthenticated: true,
            sessionExpiry: new Date(Date.now() + SESSION_TIMEOUT),
          });
          return true;
        }
      }
      
      setAuthState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
        sessionExpiry: null,
      });
      return false;
    } catch (error) {
      console.error('Auth check failed:', error);
      setAuthState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
        sessionExpiry: null,
      });
      return false;
    }
  }, []);

  // Login function
  const login = useCallback(async (credentials: LoginCredentials) => {
    setAuthState(prev => ({ ...prev, isLoading: true }));
    
    try {
      const response = await fetch('/api/auth/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (response.ok && data.success && data.data?.user) {
        setAuthState({
          user: data.data.user,
          isLoading: false,
          isAuthenticated: true,
          sessionExpiry: new Date(Date.now() + SESSION_TIMEOUT),
        });
        
        // Log admin login for audit
        await fetch('/api/admin/audit/login', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            action: 'ADMIN_LOGIN',
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
          }),
        }).catch(console.error);

        return { success: true };
      } else {
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return { success: false, error: data.message || 'Login failed' };
      }
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }));
      return { success: false, error: 'Network error. Please try again.' };
    }
  }, []);

  // Logout function
  const logout = useCallback(async () => {
    try {
      // Log admin logout for audit
      await fetch('/api/admin/audit/logout', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: 'ADMIN_LOGOUT',
          timestamp: new Date().toISOString(),
        }),
      }).catch(console.error);

      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setAuthState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
        sessionExpiry: null,
      });
      setSessionWarningShown(false);
      router.push('/admin/login');
    }
  }, [router]);

  // Refresh authentication
  const refreshAuth = useCallback(async () => {
    await checkAuth();
  }, [checkAuth]);

  // Check if session is still valid
  const checkSession = useCallback(() => {
    if (!authState.sessionExpiry) return false;
    return authState.sessionExpiry > new Date();
  }, [authState.sessionExpiry]);

  // Extend session
  const extendSession = useCallback(async () => {
    if (authState.isAuthenticated) {
      setAuthState(prev => ({
        ...prev,
        sessionExpiry: new Date(Date.now() + SESSION_TIMEOUT),
      }));
      setSessionWarningShown(false);
    }
  }, [authState.isAuthenticated]);

  // Handle session timeout
  useEffect(() => {
    if (!authState.isAuthenticated || !authState.sessionExpiry) return;

    const checkSessionTimeout = () => {
      const timeUntilExpiry = authState.sessionExpiry!.getTime() - Date.now();
      
      if (timeUntilExpiry <= 0) {
        // Session expired
        logout();
      } else if (timeUntilExpiry <= SESSION_WARNING_TIME && !sessionWarningShown) {
        // Show warning
        setSessionWarningShown(true);
        const remainingMinutes = Math.ceil(timeUntilExpiry / 60000);
        
        if (confirm(`Your session will expire in ${remainingMinutes} minute(s). Do you want to extend it?`)) {
          extendSession();
        }
      }
    };

    const interval = setInterval(checkSessionTimeout, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, [authState.isAuthenticated, authState.sessionExpiry, sessionWarningShown, logout, extendSession]);

  // Activity tracking to extend session
  useEffect(() => {
    if (!authState.isAuthenticated) return;

    const handleActivity = () => {
      if (checkSession()) {
        extendSession();
      }
    };

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    events.forEach(event => {
      document.addEventListener(event, handleActivity, true);
    });

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleActivity, true);
      });
    };
  }, [authState.isAuthenticated, checkSession, extendSession]);

  // Check auth on mount
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const contextValue: AdminAuthContextType = {
    ...authState,
    login,
    logout,
    refreshAuth,
    checkSession,
    extendSession,
  };

  return (
    <AdminAuthContext.Provider value={contextValue}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
}
