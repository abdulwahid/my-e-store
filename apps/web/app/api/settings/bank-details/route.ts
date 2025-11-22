import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function GET(request: NextRequest) {
  try {
    // For now, return default bank details since backend doesn't have this endpoint yet
    // TODO: Implement proper backend endpoint later
    const defaultBankDetails = {
      bankName: 'Habib Bank Limited (HBL)',
      accountTitle: 'MyStore Pakistan',
      accountNumber: '1234-5678-9012-3456',
      iban: 'PK36HABB0012345678901234',
      branch: 'Main Branch, Karachi',
      jazzCash: '03XX-XXXXXXX',
      easyPaisa: '03XX-XXXXXXX'
    };

    return NextResponse.json({
      success: true,
      data: defaultBankDetails
    });

  } catch (error) {
    console.error('Bank details API error:', error);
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
    
    // TODO: Forward to backend when settings endpoint is implemented
    // For now, just return the updated details
    return NextResponse.json({
      success: true,
      data: body,
      message: 'Bank details updated successfully'
    });

  } catch (error) {
    console.error('Bank details update error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}



