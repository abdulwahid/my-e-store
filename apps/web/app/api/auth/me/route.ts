import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function GET(request: NextRequest) {
  try {
    // Get the auth token from cookie
    const authToken = request.cookies.get('auth-token')?.value;
    
    if (!authToken) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'No authentication token found' 
        },
        { status: 401 }
      );
    }

    // Forward auth check to backend with token in cookie format
    const response = await fetch(`${API_URL}/auth/me`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        // Send the auth token as a cookie to the backend
        'Cookie': `auth-token=${authToken}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      // Return 401 for unauthenticated users (this is normal)
      return NextResponse.json(
        { 
          success: false, 
          error: data.error?.message || data.message || 'Unauthenticated' 
        },
        { status: response.status }
      );
    }

    // Backend returns with interceptor: { ok: true, data: <user> }
    const userData = data.data || data;
    
    return NextResponse.json({
      success: true,
      data: {
        user: userData
      }
    });

  } catch (error) {
    console.error('Auth me API error:', error);
    // Return 401 for any auth errors
    return NextResponse.json(
      { 
        success: false, 
        error: 'Unauthenticated' 
      },
      { status: 401 }
    );
  }
}


