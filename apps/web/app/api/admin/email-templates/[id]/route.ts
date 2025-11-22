import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const authToken = request.cookies.get('auth-token')?.value;

    if (!authToken) {
      return NextResponse.json(
        { ok: false, error: { message: 'Unauthorized' } },
        { status: 401 }
      );
    }

    // Forward to backend
    const response = await fetch(`${API_URL}/email-templates/${id}`, {
      method: 'GET',
      headers: {
        'Cookie': `auth-token=${authToken}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { ok: false, error: data.error || data.message || 'Failed to fetch template' },
        { status: response.status }
      );
    }

    return NextResponse.json({ ok: true, data: data.data });
  } catch (error: any) {
    console.error('Get template error:', error);
    return NextResponse.json(
      { ok: false, error: { message: error.message || 'Failed to fetch template' } },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const authToken = request.cookies.get('auth-token')?.value;

    if (!authToken) {
      return NextResponse.json(
        { ok: false, error: { message: 'Unauthorized' } },
        { status: 401 }
      );
    }

    const body = await request.json();

    // Forward to backend
    const response = await fetch(`${API_URL}/email-templates/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `auth-token=${authToken}`,
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { ok: false, error: data.error || data.message || 'Failed to save template' },
        { status: response.status }
      );
    }

    return NextResponse.json({
      ok: true,
      data: data.data,
      message: data.message || 'Template saved successfully',
    });
  } catch (error: any) {
    console.error('Save template error:', error);
    return NextResponse.json(
      { ok: false, error: { message: error.message || 'Failed to save template' } },
      { status: 500 }
    );
  }
}

