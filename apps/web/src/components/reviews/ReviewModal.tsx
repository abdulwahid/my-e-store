'use client';

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { ReviewForm } from './ReviewForm';

interface ReviewModalProps {
  productId: string;
  productName: string;
  productImage?: string;
  orderDetails?: {
    orderNumber?: string;
    email?: string;
    phone?: string;
  };
}

export function ReviewModal({ productId, productName, productImage, orderDetails }: ReviewModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentOrderDetails, setCurrentOrderDetails] = useState(orderDetails);

  useEffect(() => {
    const handleOpenModal = (event: any) => {
      setIsOpen(true);
      // Update order details if provided in event
      if (event.detail) {
        setCurrentOrderDetails(event.detail);
      }
    };

    window.addEventListener('openReviewModal', handleOpenModal);

    return () => {
      window.removeEventListener('openReviewModal', handleOpenModal);
    };
  }, []);

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleReviewSubmitted = () => {
    setIsOpen(false);
    // Trigger a refresh of reviews
    window.dispatchEvent(new CustomEvent('reviewSubmitted'));
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-50 transition-opacity"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
            <h2 className="text-2xl font-bold text-gray-900">Write a Review</h2>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              aria-label="Close modal"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            <ReviewForm
              productId={productId}
              productName={productName}
              productImage={productImage}
              orderDetails={currentOrderDetails}
              compact={true}
              onSuccess={handleReviewSubmitted}
              onCancel={handleClose}
            />
          </div>
        </div>
      </div>
    </>
  );
}

