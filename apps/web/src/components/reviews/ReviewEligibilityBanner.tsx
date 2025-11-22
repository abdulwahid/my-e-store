'use client';

import React, { useState, useEffect } from 'react';
import { Star, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { ReviewForm } from './ReviewForm';
import { useRouter } from 'next/navigation';

interface ReviewEligibilityBannerProps {
  productId: string;
  productName: string;
  productImage?: string;
  autoOpenForm?: boolean;
}

export function ReviewEligibilityBanner({
  productId,
  productName,
  productImage,
  autoOpenForm = false,
}: ReviewEligibilityBannerProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [eligibility, setEligibility] = useState<any>(null);
  const [showForm, setShowForm] = useState(autoOpenForm);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    checkEligibility();
  }, [productId]);

  useEffect(() => {
    if (autoOpenForm && eligibility?.canReview) {
      setShowForm(true);
      setTimeout(() => {
        document.getElementById('review-form')?.scrollIntoView({ 
          behavior: 'smooth',
          block: 'start' 
        });
      }, 100);
    }
  }, [autoOpenForm, eligibility]);

  const checkEligibility = async () => {
    try {
      const response = await fetch(`/api/reviews/can-review/${productId}`, {
        credentials: 'include',
      });
      const data = await response.json();

      if (response.ok && data.ok) {
        setIsLoggedIn(true);
        setEligibility(data.data);
      } else {
        setIsLoggedIn(false);
      }
    } catch (error) {
      console.error('Failed to check review eligibility:', error);
      setIsLoggedIn(false);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-blue-900 font-medium">Want to share your experience?</p>
            <p className="text-blue-700 text-sm mt-1">
              Please{' '}
              <a href="/sign-in" className="underline hover:text-blue-800">
                sign in
              </a>{' '}
              to write a review
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!eligibility?.canReview) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-yellow-900 font-medium">
              {eligibility?.reason || 'You cannot review this product yet'}
            </p>
            {eligibility?.reason?.includes('purchased') && (
              <p className="text-yellow-700 text-sm mt-1">
                Purchase this product to leave a review
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (showForm) {
    return (
      <div id="review-form">
        <ReviewForm
          productId={productId}
          productName={productName}
          productImage={productImage}
          orderId={eligibility.eligibleOrders?.[0]?.orderId}
          orderNumber={eligibility.eligibleOrders?.[0]?.orderNumber}
          orderDate={eligibility.eligibleOrders?.[0]?.orderDate}
          isVerifiedPurchase={true}
          onSuccess={() => {
            setShowForm(false);
            router.refresh();
            setTimeout(() => {
              document.getElementById('reviews-section')?.scrollIntoView({ 
                behavior: 'smooth' 
              });
            }, 500);
          }}
          onCancel={() => {
            setShowForm(false);
            if (autoOpenForm) {
              router.replace(`/products/${productId}`);
            }
          }}
        />
      </div>
    );
  }

  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-start gap-3">
          <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-green-900 font-medium">
              You purchased this product!
            </p>
            <p className="text-green-700 text-sm mt-1">
              Share your experience with other customers
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl flex items-center gap-2 flex-shrink-0"
        >
          <Star className="h-4 w-4" />
          Write a Review
        </button>
      </div>
    </div>
  );
}

