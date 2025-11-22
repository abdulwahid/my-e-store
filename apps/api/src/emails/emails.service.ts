import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as nodemailer from 'nodemailer';
import * as handlebars from 'handlebars';
import { Order } from '../entities/order.entity';
import { EmailTemplate, TemplateStatus } from '../entities/email-template.entity';

@Injectable()
export class EmailsService {
  private readonly logger = new Logger(EmailsService.name);
  private transporter: nodemailer.Transporter;

  constructor(
    private configService: ConfigService,
    @InjectRepository(EmailTemplate)
    private emailTemplatesRepository: Repository<EmailTemplate>,
  ) {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    const gmailUser = this.configService.get<string>('GMAIL_USER');
    const gmailAppPassword = this.configService.get<string>('GMAIL_APP_PASSWORD');

    if (!gmailUser || !gmailAppPassword) {
      this.logger.warn('Gmail credentials not found. Email service will be disabled.');
      return;
    }

    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: gmailUser,
        pass: gmailAppPassword,
      },
    });

    // Verify connection configuration
    this.transporter.verify((error, success) => {
      if (error) {
        this.logger.error('Email service connection failed:', error);
      } else {
        this.logger.log('Email service is ready to send messages');
      }
    });
  }

  async sendOrderConfirmationEmail(order: Order, customerEmail: string) {
    if (!this.transporter) {
      this.logger.warn('Email service not configured. Skipping order confirmation email.');
      return;
    }

    try {
      // Try to get template from database first
      let emailHtml: string;
      let subject: string;
      
      try {
        const template = await this.emailTemplatesRepository.findOne({
          where: { 
            name: 'Order Confirmation', 
            status: TemplateStatus.ACTIVE 
          },
        });

        this.logger.log(`Found template in DB: ${template ? 'YES' : 'NO'}`);
        if (template) {
          this.logger.log(`Template HTML length: ${template.htmlContent?.length}`);
          this.logger.log(`Template HTML preview: ${template.htmlContent?.substring(0, 100)}...`);
        }

        // Check if we have a real database template
        const isPlaceholder = template?.htmlContent?.includes('<!-- This template is managed in emails.service.ts');
        const isEmptyOrTooShort = !template?.htmlContent || template.htmlContent.length < 100;
        
        if (template && !isPlaceholder && !isEmptyOrTooShort) {
          // Use database template
          emailHtml = this.renderTemplate(template.htmlContent, order);
          subject = this.renderTemplate(template.subject, order);
          this.logger.log('✅ Using DATABASE template for order confirmation email');
          this.logger.log(`Subject from DB: ${template.subject}`);
        } else {
          // Fallback to hardcoded template
          emailHtml = this.generateOrderConfirmationEmail(order);
          subject = `✅ Order Confirmed - ${order.orderNumber} | Bazario`;
          this.logger.log('⚠️ Using HARDCODED template for order confirmation email');
          if (isPlaceholder) this.logger.log('Reason: Template is placeholder');
          if (isEmptyOrTooShort) this.logger.log('Reason: Template is empty or too short');
        }
      } catch (dbError) {
        // Fallback to hardcoded template if database query fails
        this.logger.error('❌ Could not fetch template from database, using hardcoded template', dbError);
        emailHtml = this.generateOrderConfirmationEmail(order);
        subject = `✅ Order Confirmed - ${order.orderNumber} | Bazario`;
      }
      
      const mailOptions = {
        from: {
          name: 'Bazario',
          address: this.configService.get<string>('GMAIL_USER'),
        },
        to: customerEmail,
        subject: subject,
        html: emailHtml,
      };

      const result = await this.transporter.sendMail(mailOptions);
      this.logger.log(`Order confirmation email sent successfully to ${customerEmail}. Message ID: ${result.messageId}`);
      return { success: true, messageId: result.messageId };
    } catch (error) {
      this.logger.error(`Failed to send order confirmation email to ${customerEmail}:`, error);
      throw error;
    }
  }

  private renderTemplate(template: string, order: Order): string {
    // Replace template variables
    const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:3000');
    const subtotal = Number(order.subtotal) || order.items.reduce((sum, item) => sum + (Number(item.unitPrice) * item.quantity), 0);
    const shipping = Number(order.shipping) || 0;
    
    return template
      .replace(/\{\{orderNumber\}\}/g, order.orderNumber)
      .replace(/\{\{customerName\}\}/g, order.customer?.name || 'Valued Customer')
      .replace(/\{\{customerEmail\}\}/g, order.email)
      .replace(/\{\{orderTotal\}\}/g, Number(order.total).toLocaleString())
      .replace(/\{\{subtotal\}\}/g, subtotal.toLocaleString())
      .replace(/\{\{shipping\}\}/g, shipping > 0 ? shipping.toLocaleString() : 'FREE')
      .replace(/\{\{orderDate\}\}/g, new Date(order.createdAt).toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      }))
      .replace(/\{\{trackingUrl\}\}/g, `${frontendUrl}/orders?orderNumber=${order.orderNumber}&email=${encodeURIComponent(order.customer?.email || order.email)}`);
  }

  private generateOrderConfirmationEmail(order: Order): string {
    // Calculate template data
    const subtotal = Number(order.subtotal) || order.items.reduce((sum, item) => sum + (Number(item.unitPrice) * item.quantity), 0);
    const shipping = Number(order.shipping) || 0;
    const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:3000');
    
    const template = `
<!DOCTYPE html>
<html lang="en" style="margin: 0; padding: 0;">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Order Confirmation - MyStore</title>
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
        
        /* Main content area */
        .main-content {
            padding: 0;
        }
        
        /* Hero section with illustration */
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
        
        /* Two-column layout for order details */
        .order-details {
            padding: 32px;
        }
        
        .order-grid {
            display: grid;
            grid-template-columns: 2fr 1fr;
            gap: 32px;
            margin-bottom: 32px;
        }
        
        /* Left column - Order items */
        .order-items {
            background: #ffffff;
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
        
        .summary-row:last-child {
            margin-bottom: 0;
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
        
        /* Customer info section */
        .customer-section {
            background: #F7FAFC;
            padding: 40px 32px;
            margin-top: 0;
        }
        
        .customer-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 32px;
            margin-top: 20px;
        }
        
        .customer-column h4 {
            font-size: 14px;
            font-weight: 600;
            color: #2D3748;
            margin-bottom: 8px;
        }
        
        .customer-column p {
            font-size: 14px;
            color: #718096;
            line-height: 1.5;
        }
        
        /* Call to action */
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
        
        .social-icons span {
            display: inline-block;
            width: 36px;
            height: 36px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 50%;
            margin: 0 8px;
            line-height: 36px;
            font-size: 18px;
        }
        
        /* Responsive */
        @media (max-width: 600px) {
            .email-wrapper {
                padding: 10px;
            }
            
            .header,
            .hero-section,
            .order-details,
            .customer-section,
            .cta-section,
            .footer {
                padding-left: 20px;
                padding-right: 20px;
            }
            
            .order-grid,
            .customer-grid {
                grid-template-columns: 1fr;
                gap: 20px;
            }
            
            .order-summary {
                margin-top: 20px;
            }
            
            .hero-content h1 {
                font-size: 24px;
            }
            
            .illustration {
                font-size: 48px;
            }
            
            .item-row {
                flex-direction: column;
                text-align: center;
                gap: 12px;
            }
            
            .item-image {
                margin: 0;
            }
            
            .item-price {
                text-align: center;
            }
            
            .footer-link {
                display: block;
                margin: 8px 0;
            }
            
            /* Mobile responsive for delivery info */
            .customer-section div[style*="grid-template-columns"] {
                display: block !important;
            }
            
            .customer-section div[style*="grid-template-columns"] > div {
                margin-bottom: 16px;
            }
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
                        Order #${order.orderNumber}
                    </div>
                </div>
            </div>
            
            <!-- Main Content -->
            <div class="main-content">
                <!-- Order Details -->
                <div class="order-details">
                    <h2 class="section-title">📦 Your Order Details</h2>
                    ${order.items.map(item => `
                        <div class="item-row">
                            <div class="item-image">📦</div>
                            <div class="item-details">
                                <div class="item-name">${item.titleSnapshot}</div>
                                <div class="item-meta">Qty: ${item.quantity}</div>
                            </div>
                            <div class="item-price">Rs. ${(Number(item.unitPrice) * item.quantity).toLocaleString()}</div>
                        </div>
                    `).join('')}
                    
                    <!-- Order Summary -->
                    <div class="order-summary">
                        <div class="summary-row">
                            <span class="summary-label">Subtotal:</span>
                            <span class="summary-value">Rs. ${subtotal.toLocaleString()}</span>
                        </div>
                        <div class="summary-row">
                            <span class="summary-label">Shipping:</span>
                            <span class="summary-value">${shipping > 0 ? `Rs. ${shipping.toLocaleString()}` : 'FREE'}</span>
                        </div>
                        <div class="summary-row">
                            <span class="summary-label">Tax:</span>
                            <span class="summary-value">Rs. 0</span>
                        </div>
                        <div class="summary-row summary-total">
                            <span class="summary-label">Total Paid:</span>
                            <span class="summary-value">Rs. ${Number(order.total).toLocaleString()}</span>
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
                                <p style="font-size: 16px; color: #2D3748; font-weight: 600; margin: 0; word-break: break-word;">${order.email}</p>
                            </div>
                            
                            <!-- Order Date Card -->
                            <div style="background: rgba(255, 255, 255, 0.95); border-radius: 12px; padding: 24px; text-align: center;">
                                <div style="width: 48px; height: 48px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;">
                                    <span style="font-size: 24px;">📅</span>
                                </div>
                                <h4 style="font-size: 12px; font-weight: 700; color: #718096; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: 0.5px;">Order Placed</h4>
                                <p style="font-size: 16px; color: #2D3748; font-weight: 600; margin: 0;">${new Date(order.createdAt).toLocaleDateString('en-US', { 
                                    year: 'numeric', 
                                    month: 'long', 
                                    day: 'numeric' 
                                })}</p>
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
                    <a href="${frontendUrl}/orders?orderNumber=${order.orderNumber}&email=${encodeURIComponent(order.customer?.email || order.email)}" class="cta-button">
                        View Order Status →
                    </a>
                </div>
                
                <!-- Footer -->
                <div class="footer">
                    <div class="footer-brand">Bazario</div>
                    <div class="footer-links">
                        <a href="${frontendUrl}" class="footer-link">Shop</a>
                        <a href="${frontendUrl}/orders" class="footer-link">Track Order</a>
                        <a href="${frontendUrl}" class="footer-link">Help Center</a>
                    </div>
                    <div class="footer-contact">
                        📧 yasirmughal4701@gmail.com<br>
                        📞 +92 322 4701887<br>
                        📍 Gulberg, Lahore, Pakistan<br><br>
                        © 2024 Bazario. All rights reserved.
                    </div>
                    <div class="social-icons">
                        <span>📘</span>
                        <span>📷</span>
                        <span>🐦</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</body>
</html>
    `;

    return template;
  }

  async sendTestTemplateEmail(to: string, templateId: string) {
    if (!this.transporter) {
      throw new Error('Email service not configured');
    }

    try {
      // Create a mock order for testing
      const mockOrder: any = {
        orderNumber: 'ORD-TEST-' + Date.now(),
        total: 15200,
        subtotal: 15000,
        shipping: 200,
        email: to,
        createdAt: new Date(),
        items: [
          {
            titleSnapshot: 'Premium Wireless Headphones',
            quantity: 1,
            unitPrice: 12500
          },
          {
            titleSnapshot: 'Cotton T-Shirt - Blue (L)',
            quantity: 2,
            unitPrice: 1500
          }
        ],
        customer: { email: to }
      };

      // Use the same logic as sendOrderConfirmationEmail to fetch from DB
      let emailHtml: string;
      let subject: string;

      try {
        const template = await this.emailTemplatesRepository.findOne({
          where: { 
            name: 'Order Confirmation', 
            status: TemplateStatus.ACTIVE 
          }
        });

        this.logger.log(`🧪 TEST EMAIL - Found template in DB: ${template ? 'YES' : 'NO'}`);
        if (template) {
          this.logger.log(`🧪 TEST EMAIL - Template HTML length: ${template.htmlContent?.length}`);
        }

        // Check if we have a real database template
        const isPlaceholder = template?.htmlContent?.includes('<!-- This template is managed in emails.service.ts');
        const isEmptyOrTooShort = !template?.htmlContent || template.htmlContent.length < 100;
        
        if (template && !isPlaceholder && !isEmptyOrTooShort) {
          // Use database template
          emailHtml = this.renderTemplate(template.htmlContent, mockOrder);
          subject = `🧪 ${this.renderTemplate(template.subject, mockOrder)}`;
          this.logger.log('🧪 TEST EMAIL - ✅ Using DATABASE template');
        } else {
          // Fallback to hardcoded template
          emailHtml = this.generateOrderConfirmationEmail(mockOrder);
          subject = `🧪 Test Email - Order Confirmation Template | Bazario`;
          this.logger.log('🧪 TEST EMAIL - ⚠️ Using HARDCODED template');
          if (isPlaceholder) this.logger.log('🧪 Reason: Template is placeholder');
          if (isEmptyOrTooShort) this.logger.log('🧪 Reason: Template is empty or too short');
        }
      } catch (dbError) {
        // Fallback to hardcoded template if database query fails
        this.logger.error('🧪 TEST EMAIL - ❌ Could not fetch template from database, using hardcoded template', dbError);
        emailHtml = this.generateOrderConfirmationEmail(mockOrder);
        subject = `🧪 Test Email - Order Confirmation Template | Bazario`;
      }

      const mailOptions = {
        from: {
          name: 'Bazario',
          address: this.configService.get<string>('GMAIL_USER'),
        },
        to,
        subject,
        html: emailHtml,
      };

      const result = await this.transporter.sendMail(mailOptions);
      this.logger.log(`Test template email sent successfully to ${to}. Message ID: ${result.messageId}`);
      return { success: true, messageId: result.messageId };
    } catch (error) {
      this.logger.error(`Failed to send test template email to ${to}:`, error);
      throw error;
    }
  }

  async sendTestEmail(to: string) {
    if (!this.transporter) {
      throw new Error('Email service not configured');
    }

    const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:3000');
    const testOrderUrl = `${frontendUrl}/orders?orderNumber=ORD-1758549402076-T3ZX5&email=${encodeURIComponent(to)}`;

    const emailHtml = this.generateTestEmailTemplate(testOrderUrl, to);

    const mailOptions = {
      from: {
        name: 'Bazario',
        address: this.configService.get<string>('GMAIL_USER'),
      },
      to,
      subject: '✅ Bazario Email System - Configuration Test',
      html: emailHtml,
    };

    const result = await this.transporter.sendMail(mailOptions);
    this.logger.log(`Test email sent successfully to ${to}. Message ID: ${result.messageId}`);
    return { success: true, messageId: result.messageId };
  }

  private generateTestEmailTemplate(orderUrl: string, email: string): string {
    const template = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Email System Test</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8fafc;
        }
        .email-container {
            background-color: white;
            border-radius: 12px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 28px;
            font-weight: 700;
        }
        .header p {
            margin: 8px 0 0 0;
            opacity: 0.9;
            font-size: 16px;
        }
        .content {
            padding: 30px;
        }
        .success-box {
            background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
            border: 2px solid #10b981;
            border-radius: 12px;
            padding: 20px;
            margin: 20px 0;
            text-align: center;
        }
        .success-icon {
            font-size: 48px;
            margin-bottom: 10px;
        }
        .test-details {
            background-color: #f8fafc;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
            border-left: 4px solid #10b981;
        }
        .detail-item {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #e5e7eb;
        }
        .detail-item:last-child {
            border-bottom: none;
        }
        .detail-label {
            font-weight: 600;
            color: #6b7280;
        }
        .detail-value {
            font-family: 'Monaco', 'Menlo', monospace;
            color: #1f2937;
            font-size: 14px;
        }
        .cta-button {
            background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
            color: white;
            padding: 16px 32px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 700;
            font-size: 16px;
            display: inline-block;
            margin: 20px 0;
            transition: all 0.3s ease;
            box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4);
        }
        .cta-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(59, 130, 246, 0.6);
        }
        .features-list {
            background: white;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
            border: 1px solid #e5e7eb;
        }
        .features-list ul {
            margin: 0;
            padding-left: 20px;
        }
        .features-list li {
            margin: 8px 0;
            color: #374151;
        }
        .footer {
            background-color: #1f2937;
            color: #9ca3af;
            padding: 30px;
            text-align: center;
            font-size: 14px;
        }
        .footer a {
            color: #3b82f6;
            text-decoration: none;
        }
        .status-badge {
            display: inline-block;
            background: #10b981;
            color: white;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="header">
            <h1>✅ Email System Active</h1>
            <p>Bazario notification system is working perfectly</p>
        </div>
        
        <div class="content">
            <div class="success-box">
                <div class="success-icon">🎉</div>
                <h2 style="margin: 0; color: #065f46;">Gmail SMTP Configuration Successful!</h2>
                <p style="margin: 10px 0 0 0; color: #047857;">Your email notification system is ready to send order confirmations.</p>
            </div>

            <div class="test-details">
                <h3 style="margin-top: 0; color: #1f2937;">Test Configuration Details</h3>
                <div class="detail-item">
                    <span class="detail-label">Status:</span>
                    <span class="status-badge">Active</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Test Email:</span>
                    <span class="detail-value">${email}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Sent At:</span>
                    <span class="detail-value">${new Date().toISOString()}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Service:</span>
                    <span class="detail-value">Gmail SMTP</span>
                </div>
            </div>

            <div style="text-align: center; margin: 30px 0;">
                <a href="${orderUrl}" class="cta-button">
                    📦 Test Order Tracking Page
                </a>
            </div>

            <div class="features-list">
                <h3 style="margin-top: 0; color: #1f2937;">Email System Features</h3>
                <ul>
                    <li><strong>✅ Order Confirmations</strong> - Automatic emails when orders are placed</li>
                    <li><strong>🎨 Professional Templates</strong> - Modern, responsive email designs</li>
                    <li><strong>🔗 Direct Order Tracking</strong> - One-click access to order status</li>
                    <li><strong>📱 Mobile Optimized</strong> - Perfect display on all devices</li>
                    <li><strong>🔐 Secure Delivery</strong> - Gmail SMTP with app passwords</li>
                    <li><strong>📊 Delivery Logging</strong> - Complete tracking and error handling</li>
                </ul>
            </div>

            <div style="background: #eff6ff; border: 1px solid #3b82f6; border-radius: 8px; padding: 15px; margin: 20px 0;">
                <p style="margin: 0; color: #1e40af;"><strong>🚀 Ready for Production:</strong> Your email notification system is configured and ready. All new orders will automatically send professional confirmation emails to customers.</p>
            </div>
        </div>
        
        <div class="footer">
            <p><strong>Bazario</strong></p>
            <p>Email Notification System</p>
            <p>📧 <a href="mailto:yasirmughal4701@gmail.com">yasirmughal4701@gmail.com</a> | 📞 +92 322 4701887</p>
        </div>
    </div>
</body>
</html>
    `;

    return template;
  }
}