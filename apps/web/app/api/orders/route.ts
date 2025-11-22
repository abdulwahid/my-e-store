import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Forward the order creation request to the backend
    const response = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { 
          success: false, 
          error: data.message || data.error || 'Failed to create order',
          details: data
        },
        { status: response.status }
      );
    }

    // Handle different response structures from backend
    const orderData = data.data?.data || data.data || data;
    const message = data.data?.message || data.message || 'Order created successfully';
    
    return NextResponse.json({
      success: true,
      data: orderData,
      message: message
    });

  } catch (error) {
    console.error('Orders API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');
    
    if (!email) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Email parameter is required' 
        },
        { status: 400 }
      );
    }
    
    // Call the public endpoint for fetching orders by email
    const response = await fetch(`${API_URL}/orders/by-email?email=${encodeURIComponent(email)}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { 
          success: false, 
          error: data.error?.message || data.message || 'Failed to fetch orders' 
        },
        { status: response.status }
      );
    }

    // Standard backend response format: { ok: true, data: [...], meta: { total: X } }
    return NextResponse.json({
      success: true,
      data: data.data || [],
      total: data.meta?.total || 0
    });

  } catch (error) {
    console.error('Orders API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}
