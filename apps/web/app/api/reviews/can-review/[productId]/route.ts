import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function GET(
  request: NextRequest,
  { params }: { params: { productId: string } }
) {
  try {
    const { productId } = params;
    const authToken = request.cookies.get('auth-token')?.value;

    if (!authToken) {
      return NextResponse.json(
        { ok: false, data: { canReview: false, reason: 'Not authenticated' } },
        { status: 200 }
      );
    }

    const response = await fetch(`${API_URL}/reviews/can-review/${productId}`, {
      headers: {
        'Content-Type': 'application/json',
        'Cookie': authToken ? `auth-token=${authToken}` : '',
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Check review eligibility error:', error);
    return NextResponse.json(
      { ok: false, error: { message: 'Failed to check eligibility' } },
      { status: 500 }
    );
  }
}

