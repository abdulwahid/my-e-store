'use client';

import React, { useState } from 'react';
import { Star, ThumbsUp, ThumbsDown, Flag, ShieldCheck, Building2, ChevronDown, ChevronUp } from 'lucide-react';
import { useToast } from '@/contexts/toast-context';

interface ReviewCardProps {
  review: {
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
    user?: {
      name: string;
    };
    customerEmail?: string; // For guest reviews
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
  };
  onVote?: (reviewId: string, vote: 'helpful' | 'not_helpful') => void;
}

export function ReviewCard({ review, onVote }: ReviewCardProps) {
  const { showToast } = useToast();
  const [expanded, setExpanded] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [hasVoted, setHasVoted] = useState(false);

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleVote = async (vote: 'helpful' | 'not_helpful') => {
    if (hasVoted) {
      showToast({
        type: 'info',
        title: 'Already Voted',
        message: 'You have already voted on this review',
        duration: 3000,
      });
      return;
    }

    setHasVoted(true);
    if (onVote) {
      onVote(review.id, vote);
    }

    showToast({
      type: 'success',
      title: 'Vote Recorded',
      message: 'Thank you for your feedback!',
      duration: 2000,
    });
  };

  const shouldTruncate = review.body && review.body.length > 300;
  const displayBody = shouldTruncate && !expanded
    ? review.body.substring(0, 300) + '...'
    : review.body;

  return (
    <div className="group bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow duration-300">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          {/* Rating and Title */}
          <div className="flex items-center gap-3 mb-2">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-4 w-4 ${
                    star <= review.rating
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            {review.title && (
              <h3 className="font-semibold text-gray-900">{review.title}</h3>
            )}
          </div>

          {/* User Info and Badges */}
          <div className="flex items-center flex-wrap gap-2 text-sm">
            <span className="font-medium text-gray-900">
              {review.user?.name || review.customerEmail || 'Anonymous'}
            </span>
            
            {review.isVerifiedPurchase && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-50 text-green-700 rounded-full text-xs font-medium border border-green-200">
                <ShieldCheck className="h-3 w-3" />
                Verified Purchase
              </span>
            )}
            
            {review.isFeatured && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs font-medium border border-blue-200">
                <Star className="h-3 w-3 fill-blue-700" />
                Featured
              </span>
            )}

            <span className="text-gray-500">•</span>
            <span className="text-gray-600">{formatDate(review.createdAt)}</span>
            
            {review.editedAt && (
              <span className="text-xs text-gray-500 italic">(edited)</span>
            )}
          </div>
        </div>
      </div>

      {/* Review Body */}
      {review.body && (
        <div className="mb-4">
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
            {displayBody}
          </p>
          {shouldTruncate && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="mt-2 flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors"
            >
              {expanded ? (
                <>
                  Show less <ChevronUp className="h-4 w-4" />
                </>
              ) : (
                <>
                  Read more <ChevronDown className="h-4 w-4" />
                </>
              )}
            </button>
          )}
        </div>
      )}

      {/* Review Photos */}
      {review.media && review.media.length > 0 && (
        <div className="flex gap-2 mb-4 overflow-x-auto">
          {review.media.map((media) => (
            <button
              key={media.id}
              onClick={() => setSelectedImage(media.fileUrl)}
              className="relative group/img flex-shrink-0"
            >
              <img
                src={media.thumbnailUrl || media.fileUrl}
                alt="Review image"
                className="w-24 h-24 object-cover rounded-lg border-2 border-gray-200 hover:border-blue-500 transition-colors cursor-pointer"
              />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover/img:bg-opacity-10 transition-opacity rounded-lg" />
            </button>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-4 mb-4 pt-4 border-t border-gray-100">
        <button
          onClick={() => handleVote('helpful')}
          disabled={hasVoted}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ThumbsUp className="h-4 w-4" />
          <span>Helpful</span>
          {review.helpfulCount > 0 && (
            <span className="text-xs font-medium">({review.helpfulCount})</span>
          )}
        </button>

        <button
          onClick={() => handleVote('not_helpful')}
          disabled={hasVoted}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ThumbsDown className="h-4 w-4" />
          <span>Not Helpful</span>
          {review.notHelpfulCount > 0 && (
            <span className="text-xs font-medium">({review.notHelpfulCount})</span>
          )}
        </button>

        <button className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors ml-auto">
          <Flag className="h-4 w-4" />
          <span>Report</span>
        </button>
      </div>

      {/* Vendor Response */}
      {review.response && (
        <div className="relative bg-gradient-to-r from-blue-50 to-purple-50 border-l-4 border-blue-600 rounded-lg p-4 mt-4">
          <div className="flex items-center gap-2 mb-2">
            <Building2 className="h-4 w-4 text-blue-600" />
            <span className="font-semibold text-blue-900">
              Response from {review.response.responderName}
            </span>
            <span className="text-xs text-blue-700 ml-auto">
              {formatDate(review.response.createdAt)}
            </span>
          </div>
          <p className="text-sm text-gray-700 leading-relaxed">
            {review.response.response}
          </p>
        </div>
      )}

      {/* Image Lightbox */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-4 right-4 text-white hover:text-gray-300"
          >
            <ChevronUp className="h-8 w-8" />
          </button>
          <img
            src={selectedImage}
            alt="Review image full size"
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}

