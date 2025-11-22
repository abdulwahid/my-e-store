import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const response = await fetch(`${API_URL}/store/products/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: data.error || 'Failed to fetch product' },
        { status: response.status }
      );
    }

    // Transform the backend response to match frontend expectations
    const product = data.data || data; // Handle wrapped response
    const transformedProduct = {
      id: product.id,
      name: product.title,
      price: parseFloat(product.skus?.[0]?.price || 0),
      originalPrice: product.skus?.[0]?.compareAtPrice ? parseFloat(product.skus[0].compareAtPrice) : null,
      images: product.media?.length > 0 
        ? product.media.map((media: any) => media.url) 
        : product.mainImage 
          ? [product.mainImage] 
          : ['/api/placeholder/300/300'],
      mainImage: product.mainImage || '/api/placeholder/300/300',
      vendor: product.vendor?.name || 'Unknown Vendor',
      vendorId: product.vendor?.slug || product.vendor?.id || '',
      vendorRating: 4.8, // TODO: Calculate from vendor ratings
      category: product.category?.name || 'Uncategorized',
      categorySlug: product.category?.slug || '',
      rating: product.reviews?.length > 0 
        ? product.reviews.reduce((acc: number, review: any) => acc + review.rating, 0) / product.reviews.length 
        : 4.5,
      reviews: product.reviews?.map((review: any) => ({
        id: review.id,
        name: review.customerName || 'Anonymous Customer',
        rating: review.rating,
        date: new Date(review.createdAt).toLocaleDateString(),
        comment: review.comment,
        verified: true,
        helpful: review.helpfulCount || 0
      })) || [],
      totalSold: Math.floor(Math.random() * 10000) + 100, // TODO: Add actual sales tracking
      inStock: true, // TODO: Calculate from inventory
      stockCount: product.skus?.[0]?.quantity || 0,
      description: product.description || '',
      features: product.brand ? [`Brand: ${product.brand}`, `Category: ${product.category?.name || 'General'}`] : [], // Generate some basic features
      specifications: product.attributes || {},
      brand: product.brand || '',
      tags: product.tags || [],
      badge: 'New', // TODO: Add badge logic
      badgeColor: 'bg-blue-500',
      shipping: {
        freeShipping: product.vendor?.freeShippingThreshold ? true : (product.vendor?.shippingCost === 0),
        freeShippingThreshold: product.vendor?.freeShippingThreshold || null,
        shippingCost: product.vendor?.shippingCost || 0,
        estimatedDays: product.vendor?.estimatedDeliveryDays || '2-3',
        express: product.vendor?.expressDeliveryAvailable ? 'Express delivery available' : 'Standard delivery only',
        trackingProvided: product.vendor?.trackingProvided !== false
      },
      returns: {
        policy: `${product.vendor?.returnPolicyDays || 30}-day return policy`,
        warranty: product.vendor?.warrantyPeriod || '1 year warranty included',
        returnConditions: product.vendor?.returnConditions || ['Items must be in original condition'],
        freeReturnShipping: product.vendor?.freeReturnShipping !== false,
        restockingFee: product.vendor?.restockingFeePercentage || 0,
        warrantyTerms: product.vendor?.warrantyTerms || []
      },
    };

    return NextResponse.json({
      success: true,
      data: transformedProduct,
    });

  } catch (error) {
    console.error('Product API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
