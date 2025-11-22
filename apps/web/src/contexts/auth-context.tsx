'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'customer';
  avatar?: string;
}

interface Vendor {
  id: string;
  email: string;
  businessName: string;
  contactPerson: string;
  status: 'pending' | 'active' | 'suspended' | 'rejected';
  logo?: string;
  description?: string;
}

interface AuthContextType {
  user: User | null;
  vendor: Vendor | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isVendor: boolean;
  login: (email: string, password: string, type: 'admin' | 'vendor') => Promise<void>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [loading, setLoading] = useState(true);

  // Check authentication status on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          if (data.data.type === 'vendor') {
            setVendor(data.data.vendor);
            setUser(null);
          } else {
            setUser(data.data.user);
            setVendor(null);
          }
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string, type: 'admin' | 'vendor') => {
    try {
      setLoading(true);
      
      const endpoint = type === 'admin' ? '/api/auth/admin/login' : '/api/auth/vendor/login';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
        credentials: 'include',
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Login failed');
      }

      if (type === 'vendor') {
        setVendor(data.data.vendor);
        setUser(null);
      } else {
        setUser(data.data.user);
        setVendor(null);
      }
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setUser(null);
      setVendor(null);
    }
  };

  const refreshAuth = async () => {
    await checkAuth();
  };

  const isAuthenticated = user !== null || vendor !== null;
  const isAdmin = user?.role === 'admin';
  const isVendor = vendor !== null;

  return (
    <AuthContext.Provider value={{
      user,
      vendor,
      loading,
      isAuthenticated,
      isAdmin,
      isVendor,
      login,
      logout,
      refreshAuth,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
