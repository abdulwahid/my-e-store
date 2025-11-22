'use client';

export default function EmailPreviewPage() {
  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">📧 Order Confirmation Email Preview</h1>
          <p className="text-gray-600">This is how your customers will see their order confirmation email</p>
        </div>
        
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <iframe
            srcDoc={emailTemplate}
            style={{
              width: '100%',
              height: '1200px',
              border: 'none',
            }}
            title="Email Preview"
          />
        </div>
      </div>
    </div>
  );
}

const emailTemplate = `
<!DOCTYPE html>
<html lang="en" style="margin: 0; padding: 0;">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Order Confirmation - Bazario</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #2D3748;
            background: #f7fafc;
            margin: 0;
            padding: 0;
        }
        
        .email-wrapper {
            width: 100%;
            background: #f7fafc;
            padding: 20px 0;
        }
        
        .email-container {
            max-width: 600px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
        }
        
        /* Header with gradient */
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 32px;
            text-align: center;
        }
        
        .header-content {
            color: white;
        }
        
        .logo {
            font-size: 32px;
            font-weight: 800;
            margin-bottom: 8px;
            letter-spacing: -0.5px;
        }
        
        .header-subtitle {
            font-size: 14px;
            opacity: 0.95;
            font-weight: 400;
        }
        
        /* Hero section */
        .hero-section {
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
            padding: 48px 32px;
            text-align: center;
            color: white;
        }
        
        .hero-content h1 {
            font-size: 36px;
            font-weight: 700;
            margin-bottom: 16px;
            line-height: 1.2;
        }
        
        .hero-content p {
            font-size: 18px;
            opacity: 0.95;
            margin-bottom: 24px;
        }
        
        .order-badge {
            display: inline-block;
            background: rgba(255, 255, 255, 0.25);
            border: 2px solid rgba(255, 255, 255, 0.5);
            border-radius: 8px;
            padding: 12px 24px;
            font-size: 16px;
            font-weight: 700;
            backdrop-filter: blur(10px);
            letter-spacing: 0.5px;
        }
        
        .illustration {
            margin: 20px 0;
            font-size: 72px;
        }
        
        /* Order details */
        .order-details {
            padding: 40px 32px;
        }
        
        .section-title {
            font-size: 20px;
            font-weight: 700;
            color: #2D3748;
            margin-bottom: 24px;
            padding-bottom: 12px;
            border-bottom: 3px solid #667eea;
        }
        
        .item-row {
            display: flex;
            align-items: center;
            padding: 20px;
            border-radius: 12px;
            background: #f7fafc;
            margin-bottom: 12px;
            transition: all 0.3s ease;
        }
        
        .item-row:hover {
            background: #edf2f7;
            transform: translateX(4px);
        }
        
        .item-image {
            width: 70px;
            height: 70px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-right: 16px;
            font-size: 32px;
            flex-shrink: 0;
        }
        
        .item-details {
            flex: 1;
        }
        
        .item-name {
            font-size: 16px;
            font-weight: 700;
            color: #2D3748;
            margin-bottom: 6px;
        }
        
        .item-meta {
            font-size: 13px;
            color: #718096;
            font-weight: 600;
        }
        
        .item-price {
            font-size: 18px;
            font-weight: 700;
            color: #667eea;
            text-align: right;
            flex-shrink: 0;
        }
        
        /* Order summary */
        .order-summary {
            background: linear-gradient(135deg, #f6f8fb 0%, #e9ecef 100%);
            border-radius: 16px;
            padding: 32px;
            margin-top: 32px;
            border: 2px solid #e2e8f0;
        }
        
        .summary-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 16px;
            font-size: 15px;
        }
        
        .summary-label {
            color: #4a5568;
            font-weight: 500;
        }
        
        .summary-value {
            color: #2D3748;
            font-weight: 600;
        }
        
        .summary-total {
            border-top: 3px solid #667eea;
            padding-top: 20px;
            margin-top: 20px;
            font-size: 20px;
            font-weight: 800;
        }
        
        .summary-total .summary-value {
            color: #667eea;
            font-size: 24px;
        }
        
        /* Customer section */
        .customer-section {
            background: #f7fafc;
            padding: 40px 32px;
        }
        
        .info-card {
            background: white;
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 16px;
            border-left: 4px solid #667eea;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        }
        
        .info-card h4 {
            font-size: 14px;
            font-weight: 700;
            color: #667eea;
            margin-bottom: 8px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        
        .info-card p {
            font-size: 16px;
            color: #2D3748;
            font-weight: 500;
        }
        
        /* CTA section */
        .cta-section {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 48px 32px;
            text-align: center;
            color: white;
        }
        
        .cta-title {
            font-size: 24px;
            font-weight: 700;
            margin-bottom: 12px;
        }
        
        .cta-subtitle {
            font-size: 16px;
            opacity: 0.95;
            margin-bottom: 28px;
        }
        
        .cta-button {
            display: inline-block;
            background: #ffffff;
            color: #667eea;
            padding: 16px 40px;
            border-radius: 8px;
            text-decoration: none;
            font-weight: 700;
            font-size: 16px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
            transition: all 0.3s ease;
        }
        
        .cta-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
        }
        
        /* Footer */
        .footer {
            background: #1a202c;
            color: #a0aec0;
            padding: 40px 32px;
            text-align: center;
        }
        
        .footer-brand {
            font-size: 24px;
            font-weight: 700;
            color: white;
            margin-bottom: 16px;
        }
        
        .footer-links {
            margin: 24px 0;
        }
        
        .footer-link {
            color: #667eea;
            text-decoration: none;
            font-size: 14px;
            font-weight: 600;
            margin: 0 16px;
        }
        
        .footer-contact {
            font-size: 13px;
            color: #718096;
            line-height: 1.8;
            margin-top: 20px;
        }
        
        .social-icons {
            margin-top: 24px;
        }
        
        .social-icons a {
            display: inline-block;
            width: 36px;
            height: 36px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 50%;
            margin: 0 8px;
            line-height: 36px;
            font-size: 18px;
            text-decoration: none;
        }
    </style>
</head>
<body>
    <div class="email-wrapper">
        <div class="email-container">
            <!-- Header -->
            <div class="header">
                <div class="header-content">
                    <div class="logo">🛍️ Bazario</div>
                    <div class="header-subtitle">Your Premium Shopping Destination</div>
                </div>
            </div>
            
            <!-- Hero Section -->
            <div class="hero-section">
                <div class="hero-content">
                    <div class="illustration">🎉</div>
                    <h1>Order Confirmed!</h1>
                    <p>Thank you for shopping with us. We're preparing your order.</p>
                    <div class="order-badge">
                        Order #ORD-2024-12345
                    </div>
                </div>
            </div>
            
            <!-- Order Details -->
            <div class="order-details">
                <h2 class="section-title">📦 Your Order Details</h2>
                
                <div class="item-row">
                    <div class="item-image">📱</div>
                    <div class="item-details">
                        <div class="item-name">Premium Wireless Headphones</div>
                        <div class="item-meta">Qty: 1 • SKU: WH-001</div>
                    </div>
                    <div class="item-price">Rs. 12,500</div>
                </div>
                
                <div class="item-row">
                    <div class="item-image">👕</div>
                    <div class="item-details">
                        <div class="item-name">Cotton T-Shirt - Blue (L)</div>
                        <div class="item-meta">Qty: 2 • SKU: TS-BL-L</div>
                    </div>
                    <div class="item-price">Rs. 3,000</div>
                </div>
                
                <!-- Order Summary -->
                <div class="order-summary">
                    <div class="summary-row">
                        <span class="summary-label">Subtotal:</span>
                        <span class="summary-value">Rs. 15,500</span>
                    </div>
                    <div class="summary-row">
                        <span class="summary-label">Shipping:</span>
                        <span class="summary-value">Rs. 200</span>
                    </div>
                    <div class="summary-row">
                        <span class="summary-label">Discount:</span>
                        <span class="summary-value" style="color: #48bb78;">- Rs. 500</span>
                    </div>
                    <div class="summary-row summary-total">
                        <span class="summary-label">Total Paid:</span>
                        <span class="summary-value">Rs. 15,200</span>
                    </div>
                </div>
            </div>
            
            <!-- Customer Information -->
            <div class="customer-section">
                <h2 class="section-title">📋 Delivery Information</h2>
                
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 16px; padding: 32px; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
                        <!-- Email Card -->
                        <div style="background: rgba(255, 255, 255, 0.95); border-radius: 12px; padding: 24px; text-align: center;">
                            <div style="width: 48px; height: 48px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;">
                                <span style="font-size: 24px;">📧</span>
                            </div>
                            <h4 style="font-size: 12px; font-weight: 700; color: #718096; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: 0.5px;">Contact Email</h4>
                            <p style="font-size: 16px; color: #2D3748; font-weight: 600; margin: 0;">customer@example.com</p>
                        </div>
                        
                        <!-- Order Date Card -->
                        <div style="background: rgba(255, 255, 255, 0.95); border-radius: 12px; padding: 24px; text-align: center;">
                            <div style="width: 48px; height: 48px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;">
                                <span style="font-size: 24px;">📅</span>
                            </div>
                            <h4 style="font-size: 12px; font-weight: 700; color: #718096; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: 0.5px;">Order Placed</h4>
                            <p style="font-size: 16px; color: #2D3748; font-weight: 600; margin: 0;">October 9, 2024</p>
                        </div>
                    </div>
                    
                    <!-- Estimated Delivery -->
                    <div style="background: rgba(255, 255, 255, 0.95); border-radius: 12px; padding: 24px; margin-top: 24px; text-align: center;">
                        <div style="display: inline-flex; align-items: center; gap: 12px;">
                            <div style="width: 48px; height: 48px; background: linear-gradient(135deg, #48bb78 0%, #38a169 100%); border-radius: 50%; display: inline-flex; align-items: center; justify-content: center;">
                                <span style="font-size: 24px;">🚚</span>
                            </div>
                            <div style="text-align: left;">
                                <h4 style="font-size: 12px; font-weight: 700; color: #718096; margin: 0 0 4px 0; text-transform: uppercase; letter-spacing: 0.5px;">Estimated Delivery</h4>
                                <p style="font-size: 18px; color: #2D3748; font-weight: 700; margin: 0;">3-5 Business Days</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Call to Action -->
            <div class="cta-section">
                <div class="cta-title">🚚 Track Your Order</div>
                <div class="cta-subtitle">Get real-time updates on your delivery status</div>
                <a href="#" class="cta-button">
                    View Order Status →
                </a>
            </div>
            
            <!-- Footer -->
            <div class="footer">
                <div class="footer-brand">Bazario</div>
                <div class="footer-links">
                    <a href="#" class="footer-link">Help Center</a>
                    <a href="#" class="footer-link">Track Order</a>
                    <a href="#" class="footer-link">Returns</a>
                </div>
                <div class="footer-contact">
                    📧 yasirmughal4701@gmail.com<br>
                    📞 +92 322 4701887<br>
                    📍 Gulberg, Lahore, Pakistan<br><br>
                    © 2024 Bazario. All rights reserved.
                </div>
                <div class="social-icons">
                    <a href="#">📘</a>
                    <a href="#">📷</a>
                    <a href="#">🐦</a>
                </div>
            </div>
        </div>
    </div>
</body>
</html>
`;

