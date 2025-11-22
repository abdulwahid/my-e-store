import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    
    // Get auth token from cookie
    const authToken = request.cookies.get('auth-token')?.value;
    
    // Forward the request to the backend
    const response = await fetch(`${API_URL}/reviews/${id}/vote`, {
      method: 'POST',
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
          ok: false,
          error: data.error?.message || data.message || 'Failed to submit vote' 
        },
        { status: response.status }
      );
    }

    return NextResponse.json({
      ok: true,
      data: data.data || data
    });

  } catch (error) {
    console.error('Review vote API error:', error);
    return NextResponse.json(
      { 
        ok: false,
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

