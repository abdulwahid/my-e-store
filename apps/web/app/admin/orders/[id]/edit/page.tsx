'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function OrderEditRedirectPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id;

  useEffect(() => {
    // For now, redirect back to order detail page
    // In future, can redirect to an order edit form
    if (orderId) {
      router.replace(`/admin/orders/${orderId}`);
    }
  }, [orderId, router]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Redirecting...</p>
      </div>
    </div>
  );
}


