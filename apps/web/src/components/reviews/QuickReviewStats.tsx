'use client';

import React, { useState, useEffect } from 'react';
import { Star } from 'lucide-react';

interface QuickReviewStatsProps {
  productId: string;
}

export function QuickReviewStats({ productId }: QuickReviewStatsProps) {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, [productId]);

  const fetchStats = async () => {
    try {
      const response = await fetch(`/api/reviews/product/${productId}/stats`);
      const data = await response.json();

      if (data.ok && data.data) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Failed to load review stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats || stats.totalReviews === 0) {
    return null;
  }

  return (
    <div className="flex items-center gap-2 mt-2">
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-5 w-5 ${
              star <= Math.round(stats.averageRating)
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
      <span className="text-lg font-semibold text-gray-900">
        {stats.averageRating.toFixed(1)}
      </span>
      <a 
        href="#reviews-section"
        className="text-blue-600 hover:text-blue-700 underline"
      >
        ({stats.totalReviews} reviews)
      </a>
    </div>
  );
}

