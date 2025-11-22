'use client';

import { ProductPageClient } from '../product-page-client';
import { notFound } from 'next/navigation';
import { use, useEffect, useState } from 'react';

async function getProduct(id: string) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const response = await fetch(`${baseUrl}/api/products/${id}`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      return null;
    }

    const result = await response.json();
    return result.success ? result.data : null;
  } catch (error) {
    console.error('Error fetching product:', error);
    return null;
  }
}

interface ProductReviewPageProps {
  params: {
    id: string;
  };
  searchParams: {
    orderNumber?: string;
    email?: string;
    phone?: string;
  };
}

export default function ProductReviewPage({ params, searchParams }: ProductReviewPageProps) {
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProduct(params.id).then(data => {
      setProduct(data);
      setLoading(false);
    });
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading product...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    notFound();
  }

  // Pass order details as special prop for guest review
  return (
    <ProductPageClient 
      product={product}
      reviewMode={true}
      orderDetails={{
        orderNumber: searchParams.orderNumber,
        email: searchParams.email,
        phone: searchParams.phone,
      }}
    />
  );
}

