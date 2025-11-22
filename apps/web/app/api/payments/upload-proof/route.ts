import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    const orderId = formData.get('orderId') as string;
    const amount = formData.get('amount') as string;
    const notes = formData.get('notes') as string;
    const paymentProof = formData.get('paymentProof') as File;

    if (!orderId || !amount || !paymentProof) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Missing required fields: orderId, amount, or paymentProof file' 
        },
        { status: 400 }
      );
    }

    // Forward the form data to the backend API
    const backendFormData = new FormData();
    backendFormData.append('orderId', orderId);
    backendFormData.append('amount', amount);
    backendFormData.append('notes', notes || '');
    backendFormData.append('paymentProof', paymentProof);

    const response = await fetch(`${API_URL}/payments/upload-proof`, {
      method: 'POST',
      body: backendFormData,
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { 
          success: false, 
          error: data.message || data.error || 'Failed to upload payment proof',
          details: data
        },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      data: data.data || data,
      message: data.message || 'Payment proof uploaded successfully. Your order is being processed.'
    });

  } catch (error) {
    console.error('Payment proof upload error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}
