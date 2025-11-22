'use client';

import React, { useState } from 'react';
import { Star, Upload, X, AlertCircle, ShieldCheck, CheckCircle2, Image as ImageIcon } from 'lucide-react';
import { useToast } from '@/contexts/toast-context';

interface ReviewFormProps {
  productId: string;
  productName: string;
  productImage?: string;
  orderId?: string;
  orderNumber?: string;
  orderDate?: Date;
  isVerifiedPurchase?: boolean;
  orderDetails?: {
    orderNumber?: string;
    email?: string;
    phone?: string;
  };
  compact?: boolean; // Use compact mode for modals (no card wrapper, no header)
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function ReviewForm({
  productId,
  productName,
  productImage,
  orderId,
  orderNumber: legacyOrderNumber,
  orderDate,
  isVerifiedPurchase = false,
  orderDetails,
  compact = false,
  onSuccess,
  onCancel,
}: ReviewFormProps) {
  // Use orderDetails if provided (guest review mode), otherwise use legacy props
  const orderNumber = orderDetails?.orderNumber || legacyOrderNumber;
  const { showToast } = useToast();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    if (images.length + files.length > 5) {
      showToast({
        type: 'error',
        title: 'Too Many Images',
        message: 'You can upload a maximum of 5 images',
        duration: 3000,
      });
      return;
    }

    setImages([...images, ...files]);

    // Create previews
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (rating === 0) {
      showToast({
        type: 'error',
        title: 'Rating Required',
        message: 'Please select a rating',
        duration: 3000,
      });
      return;
    }

    if (body && (body.length < 20 || body.length > 2000)) {
      showToast({
        type: 'error',
        title: 'Invalid Review Length',
        message: 'Review must be between 20 and 2000 characters',
        duration: 3000,
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // TODO: Upload images first and get URLs
      const mediaUrls: string[] = [];

      // Prepare the request body for guest or authenticated review
      const reviewData: any = {
        productId,
        rating,
        title: title || undefined,
        body: body || undefined,
        mediaUrls: mediaUrls.length > 0 ? mediaUrls : undefined,
      };

      // Add guest review details if provided
      if (orderDetails?.orderNumber && orderDetails?.email) {
        reviewData.customerEmail = orderDetails.email;
        reviewData.orderNumber = orderDetails.orderNumber;
        if (orderDetails.phone) {
          reviewData.customerPhone = orderDetails.phone;
        }
      } else if (orderId) {
        // Authenticated review with orderId
        reviewData.orderId = orderId;
      }

      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(reviewData),
      });

      const data = await response.json();

      if (!response.ok || !data.ok) {
        throw new Error(data.error?.message || 'Failed to submit review');
      }

      showToast({
        type: 'success',
        title: 'Review Submitted!',
        message: 'Your review has been submitted and is pending approval',
        duration: 5000,
      });

      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error('Submit review error:', error);
      showToast({
        type: 'error',
        title: 'Submission Failed',
        message: error instanceof Error ? error.message : 'Failed to submit review',
        duration: 4000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Compact mode for modals - no wrapper, no header
  if (compact) {
    return (
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Product Info */}
        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
          {productImage && (
            <img
              src={productImage}
              alt={productName}
              className="w-16 h-16 object-cover rounded-lg"
            />
          )}
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900">{productName}</h3>
            {isVerifiedPurchase && (
              <div className="flex items-center gap-1.5 mt-1">
                <ShieldCheck className="h-4 w-4 text-green-600" />
                <span className="text-sm text-green-700 font-medium">
                  Verified Purchase
                </span>
                {orderNumber && (
                  <span className="text-xs text-gray-500">• Order #{orderNumber}</span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Rating */}
        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-3">
            Rating <span className="text-red-500">*</span>
          </label>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded"
              >
                <Star
                  className={`h-8 w-8 transition-colors ${
                    star <= (hoverRating || rating)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              </button>
            ))}
            {rating > 0 && (
              <span className="ml-2 text-sm font-medium text-gray-700">
                {rating} out of 5 stars
              </span>
            )}
          </div>
        </div>

        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-semibold text-gray-900 mb-2">
            Review Title <span className="text-gray-500 font-normal">(optional)</span>
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Summarize your experience"
            maxLength={100}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
          />
          <p className="mt-1 text-xs text-gray-500">{title.length}/100 characters</p>
        </div>

        {/* Body */}
        <div>
          <label htmlFor="body" className="block text-sm font-semibold text-gray-900 mb-2">
            Your Review <span className="text-gray-500 font-normal">(optional)</span>
          </label>
          <textarea
            id="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="What did you like or dislike? How did you use this product?"
            rows={5}
            maxLength={2000}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow resize-none"
          />
          <div className="flex items-center justify-between mt-1">
            <p className="text-xs text-gray-500">
              {body.length}/2000 characters
              {body.length < 20 && body.length > 0 && ' (minimum 20 for detailed review)'}
            </p>
            {body.length >= 100 && (
              <span className="flex items-center gap-1 text-xs text-green-600 font-medium">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Detailed review
              </span>
            )}
          </div>
        </div>

        {/* Photo Upload */}
        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-2">
            Add Photos <span className="text-gray-500 font-normal">(optional, max 5)</span>
          </label>
          <p className="text-sm text-gray-600 mb-3">
            Help others by showing how the product looks
          </p>

          {/* Image Previews */}
          {imagePreviews.length > 0 && (
            <div className="flex flex-wrap gap-3 mb-3">
              {imagePreviews.map((preview, index) => (
                <div key={index} className="relative group">
                  <img
                    src={preview}
                    alt={`Preview ${index + 1}`}
                    className="w-24 h-24 object-cover rounded-lg border-2 border-gray-200"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Upload Button */}
          {images.length < 5 && (
            <label className="flex items-center justify-center gap-2 w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors">
              <ImageIcon className="h-5 w-5 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">
                Upload Images ({images.length}/5)
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* Info Banner */}
        <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-900">
            <p className="font-medium mb-1">Review Guidelines</p>
            <ul className="list-disc list-inside space-y-1 text-blue-800">
              <li>Your review will be moderated before being published</li>
              <li>Please be honest and constructive</li>
              <li>You can edit your review within 7 days</li>
            </ul>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting || rating === 0}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Submitting...
              </span>
            ) : (
              'Submit Review'
            )}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    );
  }

  // Full version with card wrapper and header (for standalone use)
  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-5">
        <h2 className="text-2xl font-bold text-white mb-1">Write a Review</h2>
        <p className="text-blue-100 text-sm">Share your experience with other customers</p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* Product Info */}
        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
          {productImage && (
            <img
              src={productImage}
              alt={productName}
              className="w-16 h-16 object-cover rounded-lg"
            />
          )}
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900">{productName}</h3>
            {isVerifiedPurchase && (
              <div className="flex items-center gap-1.5 mt-1">
                <ShieldCheck className="h-4 w-4 text-green-600" />
                <span className="text-sm text-green-700 font-medium">
                  Verified Purchase
                </span>
                {orderNumber && (
                  <span className="text-xs text-gray-500">• Order #{orderNumber}</span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Rating */}
        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-3">
            Rating <span className="text-red-500">*</span>
          </label>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded"
              >
                <Star
                  className={`h-8 w-8 transition-colors ${
                    star <= (hoverRating || rating)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              </button>
            ))}
            {rating > 0 && (
              <span className="ml-2 text-sm font-medium text-gray-700">
                {rating} out of 5 stars
              </span>
            )}
          </div>
        </div>

        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-semibold text-gray-900 mb-2">
            Review Title <span className="text-gray-500 font-normal">(optional)</span>
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Summarize your experience"
            maxLength={100}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
          />
          <p className="mt-1 text-xs text-gray-500">{title.length}/100 characters</p>
        </div>

        {/* Body */}
        <div>
          <label htmlFor="body" className="block text-sm font-semibold text-gray-900 mb-2">
            Your Review <span className="text-gray-500 font-normal">(optional)</span>
          </label>
          <textarea
            id="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="What did you like or dislike? How did you use this product?"
            rows={5}
            maxLength={2000}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow resize-none"
          />
          <div className="flex items-center justify-between mt-1">
            <p className="text-xs text-gray-500">
              {body.length}/2000 characters
              {body.length < 20 && body.length > 0 && ' (minimum 20 for detailed review)'}
            </p>
            {body.length >= 100 && (
              <span className="flex items-center gap-1 text-xs text-green-600 font-medium">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Detailed review
              </span>
            )}
          </div>
        </div>

        {/* Photo Upload */}
        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-2">
            Add Photos <span className="text-gray-500 font-normal">(optional, max 5)</span>
          </label>
          <p className="text-sm text-gray-600 mb-3">
            Help others by showing how the product looks
          </p>

          {/* Image Previews */}
          {imagePreviews.length > 0 && (
            <div className="flex flex-wrap gap-3 mb-3">
              {imagePreviews.map((preview, index) => (
                <div key={index} className="relative group">
                  <img
                    src={preview}
                    alt={`Preview ${index + 1}`}
                    className="w-24 h-24 object-cover rounded-lg border-2 border-gray-200"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Upload Button */}
          {images.length < 5 && (
            <label className="flex items-center justify-center gap-2 w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors">
              <ImageIcon className="h-5 w-5 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">
                Upload Images ({images.length}/5)
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* Info Banner */}
        <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-900">
            <p className="font-medium mb-1">Review Guidelines</p>
            <ul className="list-disc list-inside space-y-1 text-blue-800">
              <li>Your review will be moderated before being published</li>
              <li>Please be honest and constructive</li>
              <li>You can edit your review within 7 days</li>
            </ul>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting || rating === 0}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Submitting...
              </span>
            ) : (
              'Submit Review'
            )}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

