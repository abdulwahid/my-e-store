'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api-client';

interface VendorStats {
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  revenue: number;
  revenueGrowth: number;
  orderGrowth: number;
}

interface UseVendorStatsReturn {
  stats: VendorStats | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useVendorStats = (): UseVendorStatsReturn => {
  const [stats, setStats] = useState<VendorStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Fetch vendor statistics
      const response = await apiClient.get('/auth/dashboard/stats');
      const data = response.data;

      if (data.ok) {
        setStats(data.data);
      } else {
        setError(data.error || 'Failed to fetch vendor statistics');
      }
    } catch (err: any) {
      console.error('Error fetching vendor stats:', err);
      setError(err.message || 'Failed to fetch vendor statistics');
      
      // Set default values on error
      setStats({
        totalProducts: 0,
        totalOrders: 0,
        pendingOrders: 0,
        revenue: 0,
        revenueGrowth: 0,
        orderGrowth: 0
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return {
    stats,
    isLoading,
    error,
    refetch: fetchStats
  };
};
