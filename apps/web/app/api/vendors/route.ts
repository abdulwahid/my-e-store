import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function GET(request: NextRequest) {
  try {
    const response = await fetch(`${API_URL}/vendors/public`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: data.error || 'Failed to fetch vendors' },
        { status: response.status }
      );
    }

    // Transform the backend response to match frontend expectations
    const vendors = data.data?.map((vendor: any) => ({
      value: vendor.slug,
      label: vendor.name,
      id: vendor.id,
    })) || [];

    return NextResponse.json({
      success: true,
      data: vendors,
    });

  } catch (error) {
    console.error('Vendors API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
