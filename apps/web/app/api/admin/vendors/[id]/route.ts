import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    // Get auth token from cookie
    const authToken = request.cookies.get('auth-token')?.value;
    
    // Forward the request to the backend
    const response = await fetch(`${API_URL}/vendors/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': authToken ? `auth-token=${authToken}` : '',
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { 
          success: false, 
          error: data.error?.message || data.message || 'Failed to fetch vendor' 
        },
        { status: response.status }
      );
    }

    // Transform vendor data to match frontend expectations
    const vendor = data.data || data;
    const transformedVendor = {
      ...vendor,
      commission: {
        rate: vendor.commissionRate || 0,
        earned: 0, // TODO: Calculate from orders
      },
      metrics: vendor.metrics || {
        totalRevenue: 0,
        totalProducts: 0,
        totalOrders: 0,
        averageRating: 0,
        responseTime: 0,
        fulfillmentRate: 0,
        returnRate: 0,
      }
    };

    return NextResponse.json({
      success: true,
      data: transformedVendor
    });

  } catch (error) {
    console.error('Admin vendor detail API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    
    // Get auth token from cookie
    const authToken = request.cookies.get('auth-token')?.value;
    
    // Forward the request to the backend
    const response = await fetch(`${API_URL}/vendors/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': authToken ? `auth-token=${authToken}` : '',
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { 
          success: false, 
          error: data.error?.message || data.message || 'Failed to update vendor' 
        },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      data: data.data || data
    });

  } catch (error) {
    console.error('Admin vendor update API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    // Get auth token from cookie
    const authToken = request.cookies.get('auth-token')?.value;
    
    // Forward the request to the backend
    const response = await fetch(`${API_URL}/vendors/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': authToken ? `auth-token=${authToken}` : '',
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { 
          success: false, 
          error: data.error?.message || data.message || 'Failed to delete vendor' 
        },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      data: data.data || data
    });

  } catch (error) {
    console.error('Admin vendor delete API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}


