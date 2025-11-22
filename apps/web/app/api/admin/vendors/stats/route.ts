import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function GET(request: NextRequest) {
  try {
    // Fetch all vendors to calculate stats
    const response = await fetch(`${API_URL}/vendors`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': request.headers.get('cookie') || '',
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { 
          success: false, 
          error: data.error?.message || data.message || 'Failed to fetch vendor stats' 
        },
        { status: response.status }
      );
    }

    // Extract vendors array
    const vendors = data.data || data || [];
    
    // Calculate stats
    const stats = {
      total: vendors.length,
      active: vendors.filter((v: any) => v.status === 'ACTIVE').length,
      pending: vendors.filter((v: any) => v.status === 'PENDING').length,
      suspended: vendors.filter((v: any) => v.status === 'SUSPENDED').length,
      totalRevenue: 0, // Would need order data to calculate
      averageCommission: 15, // Default commission rate
    };

    return NextResponse.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Admin vendor stats API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}


