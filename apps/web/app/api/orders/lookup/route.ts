import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const orderNumber = searchParams.get('orderNumber');
  const email = searchParams.get('email');

  if (!orderNumber || !email) {
    return NextResponse.json(
      { error: 'Order number and email are required' },
      { status: 400 }
    );
  }

  try {
    // Call the backend API
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    const response = await fetch(
      `${backendUrl}/orders/lookup/${encodeURIComponent(orderNumber)}?email=${encodeURIComponent(email)}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      if (response.status === 404) {
        return NextResponse.json(
          { error: 'Order not found or email does not match our records' },
          { status: 404 }
        );
      }
      throw new Error(`Backend API error: ${response.status}`);
    }

    const apiResponse = await response.json();
    // Extract the actual order data from the backend response structure
    const order = apiResponse.data || apiResponse;
    return NextResponse.json(order);
  } catch (error) {
    console.error('Order lookup error:', error);
    return NextResponse.json(
      { error: 'Failed to lookup order. Please try again later.' },
      { status: 500 }
    );
  }
}
