import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id: vendorId } = params;
    const { searchParams } = new URL(request.url);
    
    // Get auth token from cookie
    const authToken = request.cookies.get('auth-token')?.value;
    
    // Build query string
    const page = searchParams.get('page') || '1';
    const limit = searchParams.get('limit') || '10';
    const status = searchParams.get('status') || '';
    
    const queryParams = new URLSearchParams({
      page,
      limit,
      ...(status && status !== 'all' && { status }),
    });
    
    // Forward request to backend
    const response = await fetch(
      `${API_URL}/vendors/${vendorId}/orders-admin?${queryParams.toString()}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': authToken ? `auth-token=${authToken}` : '',
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { 
          success: false, 
          error: data.error?.message || data.message || 'Failed to fetch vendor orders' 
        },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      data: data.data || data
    });

  } catch (error) {
    console.error('Admin vendor orders API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

