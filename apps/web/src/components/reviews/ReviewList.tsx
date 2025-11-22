'use client';

import React, { useState, useEffect } from 'react';
import { Filter, Star, ShieldCheck, Image, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { ReviewCard } from './ReviewCard';

interface Review {
  id: string;
  rating: number;
  title?: string;
  body?: string;
  isVerifiedPurchase: boolean;
  isFeatured?: boolean;
  helpfulCount: number;
  notHelpfulCount: number;
  createdAt: string | Date;
  editedAt?: string | Date;
  user: {
    name: string;
  };
  media?: Array<{
    id: string;
    fileUrl: string;
    thumbnailUrl?: string;
  }>;
  response?: {
    response: string;
    responderName: string;
    createdAt: string | Date;
  };
}

interface ReviewListProps {
  productId: string;
  orderDetails?: {
    orderNumber?: string;
    email?: string;
    phone?: string;
  };
}

export function ReviewList({ productId, orderDetails }: ReviewListProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  // Filters
  const [sortBy, setSortBy] = useState<string>('recent');
  const [filterRating, setFilterRating] = useState<number | null>(null);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [withPhotos, setWithPhotos] = useState(false);

  useEffect(() => {
    loadReviews();
  }, [productId, pagination.page, sortBy, filterRating, verifiedOnly, withPhotos]);

  // Listen for review submission events to refresh the list
  useEffect(() => {
    const handleReviewSubmitted = () => {
      loadReviews();
    };

    window.addEventListener('reviewSubmitted', handleReviewSubmitted);

    return () => {
      window.removeEventListener('reviewSubmitted', handleReviewSubmitted);
    };
  }, [productId, pagination.page, sortBy, filterRating, verifiedOnly, withPhotos]);

  const loadReviews = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        sortBy,
        ...(filterRating && { rating: filterRating.toString() }),
        ...(verifiedOnly && { verifiedOnly: 'true' }),
        ...(withPhotos && { withPhotos: 'true' }),
      });

      const response = await fetch(`/api/reviews/product/${productId}?${params}`);
      const data = await response.json();

      if (data.ok && data.data) {
        setReviews(data.data.reviews || []);
        setPagination(data.data.pagination || pagination);
      }
    } catch (error) {
      console.error('Failed to load reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (reviewId: string, vote: 'helpful' | 'not_helpful') => {
    try {
      const response = await fetch(`/api/reviews/${reviewId}/vote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ vote }),
      });

      if (response.ok) {
        // Refresh reviews to show updated counts
        loadReviews();
      }
    } catch (error) {
      console.error('Failed to vote:', error);
    }
  };

  const handlePageChange = (newPage: number) => {
    setPagination({ ...pagination, page: newPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Don't show anything if no reviews exist (stats component handles empty state)
  if (!loading && reviews.length === 0 && pagination.total === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Write Review Button for users with reviews */}
      {reviews.length > 0 && (
        <div className="flex justify-end">
          <button
            onClick={() => {
              window.dispatchEvent(new CustomEvent('openReviewModal', { 
                detail: orderDetails 
              }));
            }}
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-md hover:shadow-lg"
          >
            <Star className="h-5 w-5" />
            Write a Review
          </button>
        </div>
      )}

      {/* Filters & Sort - Only show if there are reviews */}
      {reviews.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="h-5 w-5 text-gray-600" />
          <h4 className="font-semibold text-gray-900">Filter & Sort</h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Sort */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            >
              <option value="recent">Most Recent</option>
              <option value="highest">Highest Rated</option>
              <option value="lowest">Lowest Rated</option>
              <option value="helpful">Most Helpful</option>
            </select>
          </div>

          {/* Rating Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
            <select
              value={filterRating || ''}
              onChange={(e) => setFilterRating(e.target.value ? parseInt(e.target.value) : null)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            >
              <option value="">All Ratings</option>
              {[5, 4, 3, 2, 1].map((rating) => (
                <option key={rating} value={rating}>
                  {rating} Stars
                </option>
              ))}
            </select>
          </div>

          {/* Toggles */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Options</label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700 flex items-center gap-1">
                <ShieldCheck className="h-4 w-4 text-green-600" />
                Verified Only
              </span>
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">&nbsp;</label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={withPhotos}
                onChange={(e) => setWithPhotos(e.target.checked)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700 flex items-center gap-1">
                <Image className="h-4 w-4 text-blue-600" />
                With Photos
              </span>
            </label>
          </div>
        </div>
      </div>
      )}

      {/* Reviews */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-200">
          <Star className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 font-medium">No reviews found</p>
          <p className="text-sm text-gray-500 mt-1">
            Try adjusting your filters or be the first to review!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} onVote={handleVote} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && !loading && (
        <div className="flex items-center justify-between bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-sm text-gray-700">
            Showing <span className="font-medium">{((pagination.page - 1) * pagination.limit) + 1}</span> to{' '}
            <span className="font-medium">
              {Math.min(pagination.page * pagination.limit, pagination.total)}
            </span>{' '}
            of <span className="font-medium">{pagination.total}</span> reviews
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                const page = i + 1;
                return (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      pagination.page === page
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page === pagination.pages}
              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

