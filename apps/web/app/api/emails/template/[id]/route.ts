import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;

  // TODO: Fetch from database
  // For now, return mock HTML

  const templates: Record<string, string> = {
    'order-confirmation': `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { margin: 0; padding: 20px; background: #f7fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; }
        .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center; color: white; }
        .hero { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 48px 32px; text-align: center; color: white; }
        .content { padding: 40px; }
        .item-row { background: #f7fafc; padding: 20px; border-radius: 12px; margin-bottom: 12px; }
        .summary { background: linear-gradient(135deg, #f6f8fb 0%, #e9ecef 100%); border-radius: 16px; padding: 32px; margin-top: 32px; border: 2px solid #e2e8f0; }
        .cta-button { display: inline-block; background: #667eea; color: white; padding: 16px 40px; border-radius: 8px; text-decoration: none; font-weight: bold; margin-top: 20px; }
        .footer { background: #1a202c; color: #a0aec0; padding: 40px; text-align: center; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 style="margin: 0; font-size: 32px;">🛍️ Bazario</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.95;">Your Premium Shopping Destination</p>
        </div>
        <div class="hero">
            <div style="font-size: 72px; margin: 20px 0;">🎉</div>
            <h1 style="font-size: 36px; margin: 0 0 16px 0;">Order Confirmed!</h1>
            <p style="font-size: 18px; opacity: 0.95; margin: 0 0 24px 0;">Thank you for shopping with us. We're preparing your order.</p>
            <div style="display: inline-block; background: rgba(255,255,255,0.25); border: 2px solid rgba(255,255,255,0.5); border-radius: 8px; padding: 12px 24px; font-size: 16px; font-weight: 700;">
                Order #{{orderNumber}}
            </div>
        </div>
        <div class="content">
            <h2 style="color: #2D3748; border-bottom: 3px solid #667eea; padding-bottom: 12px;">📦 Your Order Details</h2>
            <div class="item-row">
                <p style="margin: 0; font-weight: 700; color: #2D3748;">Sample Product</p>
                <p style="margin: 5px 0 0 0; color: #718096; font-size: 13px;">Qty: 1</p>
            </div>
            <div class="summary">
                <p style="display: flex; justify-content: space-between; margin: 0 0 16px 0;"><span>Subtotal:</span><span style="font-weight: 600;">Rs. {{subtotal}}</span></p>
                <p style="display: flex; justify-content: space-between; margin: 0 0 16px 0;"><span>Shipping:</span><span style="font-weight: 600;">Rs. {{shipping}}</span></p>
                <p style="display: flex; justify-content: space-between; margin: 20px 0 0 0; padding-top: 20px; border-top: 3px solid #667eea; font-size: 20px; font-weight: 800;"><span>Total Paid:</span><span style="color: #667eea; font-size: 24px;">Rs. {{total}}</span></p>
            </div>
            <div style="text-align: center;">
                <a href="{{trackingUrl}}" class="cta-button">View Order Status →</a>
            </div>
        </div>
        <div class="footer">
            <p style="font-size: 24px; font-weight: 700; color: white; margin: 0 0 16px 0;">Bazario</p>
            <p style="margin: 24px 0;">
                <a href="#" style="color: #667eea; text-decoration: none; font-weight: 600; margin: 0 16px;">Shop</a>
                <a href="#" style="color: #667eea; text-decoration: none; font-weight: 600; margin: 0 16px;">Track Order</a>
                <a href="#" style="color: #667eea; text-decoration: none; font-weight: 600; margin: 0 16px;">Help</a>
            </p>
            <p style="font-size: 13px; line-height: 1.8; margin-top: 20px;">
                📧 yasirmughal4701@gmail.com<br>
                📞 +92 322 4701887<br>
                📍 Gulberg, Lahore, Pakistan<br><br>
                © 2024 Bazario. All rights reserved.
            </p>
        </div>
    </div>
</body>
</html>
    `,
  };

  const template = templates[id] || templates['order-confirmation'];

  return new NextResponse(template, {
    headers: {
      'Content-Type': 'text/html',
    },
  });
}

