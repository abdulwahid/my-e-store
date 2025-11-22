import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    
    // Get auth token from cookie
    const authToken = request.cookies.get('auth-token')?.value;

    // For now, return default system settings since backend doesn't have full implementation
    // TODO: Forward to backend when admin settings endpoint is fully implemented
    
    if (type === 'system_config') {
      const defaultSystemSettings = {
        siteName: 'MyStore Pakistan',
        siteDescription: 'Your trusted online marketplace',
        contactEmail: 'support@mystore.pk',
        supportPhone: '+92-XXX-XXXXXXX',
        address: '123 Business District, Karachi, Pakistan',
        orderProcessingTime: '1-2 business days',
        freeShippingThreshold: '5000'
      };

      return NextResponse.json({
        success: true,
        data: {
          type: 'system_config',
          value: defaultSystemSettings
        }
      });
    }

    // For other types, return empty data
    return NextResponse.json({
      success: true,
      data: null
    });

  } catch (error) {
    console.error('Admin settings API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Get auth token from cookie
    const authToken = request.cookies.get('auth-token')?.value;
    
    // TODO: Forward to backend admin settings endpoint when fully implemented
    // For now, just return success
    return NextResponse.json({
      success: true,
      data: body,
      message: 'Settings updated successfully'
    });

  } catch (error) {
    console.error('Admin settings update error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}


