import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function GET(request: NextRequest) {
  try {
    // Get auth token from cookie
    const authToken = request.cookies.get('auth-token')?.value;
    
    // Fetch all users to calculate customer stats
    const response = await fetch(`${API_URL}/users`, {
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
          error: data.error?.message || data.message || 'Failed to fetch customer stats' 
        },
        { status: response.status }
      );
    }

    // Extract users array and filter for customers
    const users = data.data || data || [];
    const customers = Array.isArray(users) 
      ? users.filter((user: any) => user.role === 'CUSTOMER')
      : [];
    
    // Calculate stats
    const stats = {
      total: customers.length,
      active: customers.filter((c: any) => c.isActive !== false).length,
      verified: customers.filter((c: any) => c.emailVerified === true).length,
      totalRevenue: 0, // Would need order data to calculate
      averageOrderValue: 0, // Would need order data to calculate
    };

    return NextResponse.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Admin customer stats API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}


