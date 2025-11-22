import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Forward all query parameters to the backend
    const backendUrl = new URL('/store/products', API_URL);
    searchParams.forEach((value, key) => {
      backendUrl.searchParams.append(key, value);
    });

    const response = await fetch(backendUrl.toString(), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: data.error || 'Failed to fetch products' },
        { status: response.status }
      );
    }

    // Transform the backend response to match frontend expectations
    const backendData = data.data || data; // Handle both wrapped and unwrapped responses
    const transformedProducts = backendData.products?.map((product: any) => ({
      id: product.id,
      name: product.title,
      price: parseFloat(product.skus?.[0]?.price || 0),
      originalPrice: product.skus?.[0]?.compareAtPrice ? parseFloat(product.skus[0].compareAtPrice) : null,
      image: product.mainImage || '/api/placeholder/300/300',
      vendor: product.vendor?.name || 'Unknown Vendor',
      vendorSlug: product.vendor?.slug || '',
      category: product.category?.name || 'Uncategorized',
      categorySlug: product.category?.slug || '',
      rating: 4.5, // TODO: Calculate from reviews
      reviews: product.reviews?.length || 0,
      inStock: true, // TODO: Calculate from inventory
      featured: false, // TODO: Add featured field to backend
      description: product.description,
      brand: product.brand,
      tags: product.tags || [],
    })) || [];

    return NextResponse.json({
      success: true,
      data: transformedProducts,
      pagination: backendData.pagination,
    });

  } catch (error) {
    console.error('Products API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
