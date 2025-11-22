import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Forward the admin login request to the backend
    const response = await fetch(`${API_URL}/auth/admin/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    console.log('Backend admin login response:', JSON.stringify(data, null, 2));

    if (!response.ok) {
      console.error('Admin login failed:', data);
      return NextResponse.json(
        { 
          success: false, 
          message: data.error?.message || data.message || data.error || 'Login failed'
        },
        { status: response.status }
      );
    }

    // Backend returns: { ok: true, data: { user: ..., accessToken: ... } }
    // Extract the actual data from the interceptor wrapper
    const backendData = data.data || data;
    
    if (!backendData.user) {
      console.error('No user in backend response:', backendData);
      return NextResponse.json(
        { 
          success: false, 
          message: 'Invalid response from server'
        },
        { status: 500 }
      );
    }
    
    console.log('Admin login successful for:', backendData.user.email);
    
    // Create the response with standard format expected by frontend
    const result = NextResponse.json({
      success: true,
      data: {
        user: backendData.user,
        accessToken: backendData.accessToken
      }
    });

    // Set cookies on the Next.js domain (localhost:3000) instead of forwarding
    // This fixes the issue where cookies from backend (3001) aren't accessible on frontend (3000)
    const isProduction = process.env.NODE_ENV === 'production';
    const cookieOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax' as const, // Changed from 'strict' to 'lax' for better compatibility
      path: '/',
      maxAge: 15 * 60, // 15 minutes in seconds
    };

    // Set the auth token cookie
    result.cookies.set('auth-token', backendData.accessToken, cookieOptions);

    return result;

  } catch (error) {
    console.error('Admin login API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

