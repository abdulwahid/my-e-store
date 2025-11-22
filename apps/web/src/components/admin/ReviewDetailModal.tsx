'use client';

import React, { useState } from 'react';
import { X, Star, ShieldCheck, Calendar, User, Package, CheckCircle, XCircle, Flag, Clock } from 'lucide-react';

interface ReviewDetailModalProps {
  review: {
    id: string;
    productId: string;
    userId?: string;
    customerEmail?: string;
    rating: number;
    title?: string;
    body?: string;
    isApproved: boolean;
    status?: string;
    createdAt: string;
    user?: {
      id: string;
      name: string;
      email: string;
    };
    product?: {
      id: string;
      title: string; // Product entity uses "title" not "name"
      vendor?: {
        id: string;
        name: string;
      };
    };
  } | null;
  isOpen: boolean;
  onClose: () => void;
  onModerate: (action: 'approve' | 'reject' | 'flag', reason?: string) => void;
  isLoading?: boolean;
}

export function ReviewDetailModal({ review, isOpen, onClose, onModerate, isLoading }: ReviewDetailModalProps) {
  const [selectedAction, setSelectedAction] = useState<'approve' | 'reject' | 'flag' | ''>('');

  if (!isOpen || !review) return null;

  const renderStars = (rating: number) => {
    return [...Array(5)].map((_, i) => (
      <Star
        key={i}
        className={`h-5 w-5 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
      />
    ));
  };

  const getStatusBadge = () => {
    if (review.isApproved) {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-100 text-green-800 text-sm font-medium">
          <CheckCircle className="h-4 w-4" />
          Approved
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-yellow-100 text-yellow-800 text-sm font-medium">
        <Clock className="h-4 w-4" />
        Pending
      </span>
    );
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-gray-900">Review Details</h2>
              {getStatusBadge()}
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              aria-label="Close modal"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Product Info */}
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                <Package className="h-4 w-4" />
                Product
              </div>
              <p className="font-semibold text-gray-900">{review.product?.title || 'Unknown Product'}</p>
              {review.product?.vendor && (
                <p className="text-sm text-gray-600 mt-1">
                  by <span className="font-medium">{review.product.vendor.name}</span>
                </p>
              )}
              {!review.product && review.productId && (
                <p className="text-xs text-gray-500 mt-1">Product ID: {review.productId}</p>
              )}
            </div>

            {/* Customer Info */}
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                <User className="h-4 w-4" />
                Customer
              </div>
              {review.user ? (
                <>
                  <p className="font-semibold text-gray-900">{review.user.name}</p>
                  <p className="text-sm text-gray-600">{review.user.email}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <ShieldCheck className="h-4 w-4 text-green-600" />
                    <span className="text-xs text-green-700 font-medium">Verified Purchase</span>
                  </div>
                </>
              ) : review.customerEmail ? (
                <>
                  <p className="font-semibold text-gray-900">Guest Customer</p>
                  <p className="text-sm text-gray-600">{review.customerEmail}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <ShieldCheck className="h-4 w-4 text-green-600" />
                    <span className="text-xs text-green-700 font-medium">Verified Purchase</span>
                  </div>
                </>
              ) : (
                <p className="text-gray-600">Anonymous</p>
              )}
            </div>

            {/* Rating */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Rating</label>
              <div className="flex items-center gap-2">
                {renderStars(review.rating)}
                <span className="text-lg font-semibold text-gray-900 ml-2">
                  {review.rating}.0 out of 5
                </span>
              </div>
            </div>

            {/* Title */}
            {review.title && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Title</label>
                <p className="text-gray-900 font-medium text-lg">{review.title}</p>
              </div>
            )}

            {/* Review Body */}
            {review.body && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Review</label>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-gray-900 whitespace-pre-wrap">{review.body}</p>
                </div>
              </div>
            )}

            {/* Date */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="h-4 w-4" />
              <span>
                Submitted on {new Date(review.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 rounded-b-2xl">
            {/* Status Change Section */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Super Admin Action:
              </label>
              <div className="flex items-center gap-3">
                <select
                  value={selectedAction}
                  onChange={(e) => setSelectedAction(e.target.value as any)}
                  disabled={isLoading}
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="">Select action...</option>
                  <option value="approve">✅ Approve - Make review public</option>
                  <option value="reject">❌ Reject - Hide from customers</option>
                  <option value="flag">🚩 Flag - Mark for investigation</option>
                </select>
                <button
                  onClick={() => {
                    if (selectedAction) {
                      onModerate(selectedAction);
                      setSelectedAction('');
                    }
                  }}
                  disabled={!selectedAction || isLoading}
                  className={`px-6 py-2.5 font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 min-w-[140px] justify-center ${
                    selectedAction === 'approve' ? 'bg-green-600 hover:bg-green-700 text-white' :
                    selectedAction === 'reject' ? 'bg-red-600 hover:bg-red-700 text-white' :
                    selectedAction === 'flag' ? 'bg-orange-600 hover:bg-orange-700 text-white' :
                    'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      {selectedAction === 'approve' ? 'Approving...' :
                       selectedAction === 'reject' ? 'Rejecting...' :
                       selectedAction === 'flag' ? 'Flagging...' :
                       'Updating...'}
                    </>
                  ) : (
                    <>
                      {selectedAction === 'approve' && <CheckCircle className="h-4 w-4" />}
                      {selectedAction === 'reject' && <XCircle className="h-4 w-4" />}
                      {selectedAction === 'flag' && <Flag className="h-4 w-4" />}
                      {selectedAction === 'approve' ? 'Approve Review' :
                       selectedAction === 'reject' ? 'Reject Review' :
                       selectedAction === 'flag' ? 'Flag Review' :
                       'Select Action'}
                    </>
                  )}
                </button>
              </div>
              
              {/* Action Preview */}
              {selectedAction && (
                <div className={`mt-3 p-3 rounded-lg border-l-4 ${
                  selectedAction === 'approve' ? 'bg-green-50 border-green-500' :
                  selectedAction === 'reject' ? 'bg-red-50 border-red-500' :
                  'bg-orange-50 border-orange-500'
                }`}>
                  <p className={`text-sm font-medium ${
                    selectedAction === 'approve' ? 'text-green-800' :
                    selectedAction === 'reject' ? 'text-red-800' :
                    'text-orange-800'
                  }`}>
                    {selectedAction === 'approve' && '✅ This review will be approved and visible to all customers'}
                    {selectedAction === 'reject' && '❌ This review will be rejected and hidden from public view'}
                    {selectedAction === 'flag' && '🚩 This review will be flagged for further investigation'}
                  </p>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-200">
              <div className="text-sm text-gray-600">
                Current Status: <span className={`font-semibold ${
                  review.status === 'APPROVED' ? 'text-green-600' : 
                  review.status === 'REJECTED' ? 'text-red-600' : 
                  review.status === 'FLAGGED' ? 'text-orange-600' : 
                  'text-yellow-600'
                }`}>
                  {review.status || 'PENDING'}
                </span>
              </div>
              <button
                onClick={onClose}
                className="px-5 py-2.5 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

