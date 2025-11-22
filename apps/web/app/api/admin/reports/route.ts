import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const period = searchParams.get('period') || '30d';
    
    if (!type) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Report type is required' 
        },
        { status: 400 }
      );
    }

    // Get auth token from cookie
    const authToken = request.cookies.get('auth-token')?.value;
    
    // Map report types to backend endpoints
    let endpoint = '';
    switch (type) {
      case 'sales':
        endpoint = `/admin/reports/sales?period=${period}`;
        break;
      case 'vendors':
        endpoint = `/admin/reports/vendors?period=${period}`;
        break;
      case 'customers':
        endpoint = `/admin/reports/customers?period=${period}`;
        break;
      default:
        return NextResponse.json(
          { 
            success: false, 
            error: 'Invalid report type' 
          },
          { status: 400 }
        );
    }
    
    // Forward the request to the backend
    const response = await fetch(`${API_URL}${endpoint}`, {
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
          error: data.error?.message || data.message || 'Failed to fetch report' 
        },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      data: data.data || data
    });

  } catch (error) {
    console.error('Admin reports API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}


