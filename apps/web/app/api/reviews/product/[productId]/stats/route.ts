import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function GET(
  request: NextRequest,
  { params }: { params: { productId: string } }
) {
  try {
    const { productId } = params;

    const response = await fetch(`${API_URL}/reviews/product/${productId}/stats`, {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Get product review stats error:', error);
    return NextResponse.json(
      { ok: false, error: { message: 'Failed to fetch review stats' } },
      { status: 500 }
    );
  }
}

