import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    
    if (!type) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Security type is required' 
        },
        { status: 400 }
      );
    }

    // Get auth token from cookie
    const authToken = request.cookies.get('auth-token')?.value;
    
    // Map security types to backend endpoints
    let endpoint = '';
    switch (type) {
      case 'events':
        const page = searchParams.get('page') || '1';
        const limit = searchParams.get('limit') || '20';
        endpoint = `/admin/security/events?page=${page}&limit=${limit}`;
        break;
      case 'sessions':
        endpoint = `/admin/security/sessions`;
        break;
      default:
        return NextResponse.json(
          { 
            success: false, 
            error: 'Invalid security type' 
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
          error: data.error?.message || data.message || 'Failed to fetch security data' 
        },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      data: data.data || data
    });

  } catch (error) {
    console.error('Admin security API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}


