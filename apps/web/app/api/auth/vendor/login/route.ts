import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Forward the vendor login request to the backend
    const response = await fetch(`${API_URL}/auth/login`, {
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
          error: data.error?.message || data.message || data.error || 'Login failed'
        },
        { status: response.status }
      );
    }

    // Backend returns: { ok: true, data: { user: ..., accessToken: ... } }
    const backendData = data.data || data;
    const user = backendData.user;
    
    // Verify this is a vendor account
    if (!user || user.role !== 'VENDOR_OWNER') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'This account is not associated with a vendor.' 
        },
        { status: 403 }
      );
    }

    // Create the response with standard format
    const result = NextResponse.json({
      success: true,
      data: {
        user: user,
        vendor: user.ownedVendor || user.vendor,
        accessToken: backendData.accessToken
      }
    });

    // IMPORTANT: Set auth-token cookie directly on Next.js domain (localhost:3000)
    // This ensures the cookie is accessible for subsequent API calls
    const isProduction = process.env.NODE_ENV === 'production';
    const cookieOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax' as const,
      path: '/',
      maxAge: 15 * 60, // 15 minutes in seconds
    };
    
    result.cookies.set('auth-token', backendData.accessToken, cookieOptions);

    return result;

  } catch (error) {
    console.error('Vendor login API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

