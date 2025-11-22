'use client';

import React, { useState, useEffect } from 'react';
import { Star, TrendingUp, ShieldCheck, Image, Loader2 } from 'lucide-react';

interface ReviewStatsProps {
  productId: string;
}

interface Stats {
  totalReviews: number;
  averageRating: number;
  ratingDistribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
  verifiedPurchaseCount: number;
  withPhotosCount: number;
}

export function ReviewStats({ productId }: ReviewStatsProps) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  // Listen for review submission events to refresh stats
  useEffect(() => {
    const handleReviewSubmitted = () => {
      fetchStats();
    };

    window.addEventListener('reviewSubmitted', handleReviewSubmitted);

    return () => {
      window.removeEventListener('reviewSubmitted', handleReviewSubmitted);
    };
  }, [productId]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/reviews/product/${productId}/stats`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch review statistics');
      }
      
      const data = await response.json();
      setStats(data.data || data);
    } catch (err: any) {
      console.error('Error fetching review stats:', err);
      setError(err.message);
      // Set default stats on error
      setStats({
        totalReviews: 0,
        averageRating: 0,
        ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
        verifiedPurchaseCount: 0,
        withPhotosCount: 0
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-12 shadow-sm">
        <div className="flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <span className="ml-3 text-gray-600">Loading review statistics...</span>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-12 shadow-sm">
        <div className="text-center text-gray-500">
          <p>Unable to load review statistics</p>
          {error && <p className="text-sm text-red-500 mt-2">{error}</p>}
        </div>
      </div>
    );
  }
  const getPercentage = (count: number) => {
    if (!stats || stats.totalReviews === 0) return 0;
    return Math.round((count / stats.totalReviews) * 100);
  };

  const getBarWidth = (count: number) => {
    return `${getPercentage(count)}%`;
  };
  
  // Don't show empty state in ReviewStats - let ReviewList handle it
  if (stats.totalReviews === 0) {
    return null;
  }

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl border border-gray-200 p-6 shadow-sm">
      {/* Header */}
      <h3 className="text-xl font-bold text-gray-900 mb-6">Customer Reviews</h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Overall Rating */}
        <div className="flex flex-col items-center justify-center text-center p-6 bg-white rounded-xl border border-gray-100">
          <div className="text-5xl font-bold text-gray-900 mb-2">
            {stats.averageRating.toFixed(1)}
          </div>
          <div className="flex items-center gap-1 mb-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-6 w-6 ${
                  star <= Math.round(stats.averageRating)
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-gray-300'
                }`}
              />
            ))}
          </div>
          <p className="text-sm text-gray-600">
            Based on <span className="font-semibold">{stats.totalReviews}</span> reviews
          </p>
        </div>

        {/* Rating Distribution */}
        <div className="space-y-3">
          {[5, 4, 3, 2, 1].map((rating) => {
            const count = stats.ratingDistribution[rating as keyof typeof stats.ratingDistribution];
            const percentage = getPercentage(count);

            return (
              <div key={rating} className="flex items-center gap-3">
                <div className="flex items-center gap-1 w-16 flex-shrink-0">
                  <span className="text-sm font-medium text-gray-700">{rating}</span>
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                </div>
                <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-yellow-400 to-yellow-500 transition-all duration-500 rounded-full"
                    style={{ width: getBarWidth(count) }}
                  />
                </div>
                <div className="flex items-center gap-2 w-20 justify-end">
                  <span className="text-sm font-medium text-gray-700">{percentage}%</span>
                  <span className="text-xs text-gray-500">({count})</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-200">
        <div className="flex flex-col items-center p-4 bg-green-50 rounded-lg">
          <ShieldCheck className="h-6 w-6 text-green-600 mb-2" />
          <p className="text-2xl font-bold text-green-900">{stats.verifiedPurchaseCount}</p>
          <p className="text-xs text-green-700 text-center">Verified Purchases</p>
        </div>

        <div className="flex flex-col items-center p-4 bg-blue-50 rounded-lg">
          <Image className="h-6 w-6 text-blue-600 mb-2" />
          <p className="text-2xl font-bold text-blue-900">{stats.withPhotosCount}</p>
          <p className="text-xs text-blue-700 text-center">Reviews with Photos</p>
        </div>

        <div className="flex flex-col items-center p-4 bg-purple-50 rounded-lg">
          <TrendingUp className="h-6 w-6 text-purple-600 mb-2" />
          <p className="text-2xl font-bold text-purple-900">
            {stats.totalReviews > 0
              ? Math.round((stats.verifiedPurchaseCount / stats.totalReviews) * 100)
              : 0}%
          </p>
          <p className="text-xs text-purple-700 text-center">Verification Rate</p>
        </div>
      </div>
    </div>
  );
}

