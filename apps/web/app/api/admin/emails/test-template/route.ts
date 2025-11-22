import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function POST(request: NextRequest) {
  try {
    // Get auth token from cookie
    const authToken = request.cookies.get('auth-token')?.value;

    if (!authToken) {
      return NextResponse.json(
        { ok: false, error: { message: 'Unauthorized - Please log in as admin' } },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { to, templateId } = body;

    if (!to || !templateId) {
      return NextResponse.json(
        { ok: false, error: { message: 'Email and template ID are required' } },
        { status: 400 }
      );
    }

    // Forward the request to the backend
    const response = await fetch(`${API_URL}/emails/test-template`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `auth-token=${authToken}`,
      },
      body: JSON.stringify({ to, templateId }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { ok: false, error: data.error || data.message || 'Failed to send test email' },
        { status: response.status }
      );
    }

    return NextResponse.json({ ok: true, data });
  } catch (error: any) {
    console.error('Test email error:', error);
    return NextResponse.json(
      { ok: false, error: { message: error.message || 'Failed to send test email' } },
      { status: 500 }
    );
  }
}

