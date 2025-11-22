import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Log the admin login audit event
    // For now, just log to console. In production, this should be stored in a database
    console.log('[ADMIN AUDIT]', {
      action: body.action,
      timestamp: body.timestamp,
      userAgent: body.userAgent,
      ip: request.ip || request.headers.get('x-forwarded-for') || 'unknown',
    });

    return NextResponse.json({
      success: true,
      message: 'Audit log recorded'
    });

  } catch (error) {
    console.error('Audit log error:', error);
    // Don't fail the login if audit logging fails
    return NextResponse.json(
      { 
        success: true, 
        message: 'Audit log skipped' 
      },
      { status: 200 }
    );
  }
}


