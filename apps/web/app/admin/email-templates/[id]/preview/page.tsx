'use client';

import { useRouter, useParams } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function PreviewEmailTemplatePage() {
  const router = useRouter();
  const params = useParams();
  const templateId = params.id as string;

  const [templateHtml, setTemplateHtml] = useState('');

  useEffect(() => {
    // Load template HTML
    if (templateId === 'order-confirmation') {
      // This would come from your API
      fetch('/api/emails/template/order-confirmation')
        .then((res) => res.text())
        .then((html) => setTemplateHtml(html))
        .catch(() => {
          // Fallback to mock data
          setTemplateHtml(`
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { margin: 0; padding: 20px; background: #f7fafc; font-family: Arial, sans-serif; }
                    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.1); }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center; color: white; }
                    .content { padding: 40px; }
                    .footer { background: #1a202c; color: #a0aec0; padding: 40px; text-align: center; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1 style="margin: 0; font-size: 32px;">🛍️ Bazario</h1>
                        <p style="margin: 10px 0 0 0; opacity: 0.95;">Your Premium Shopping Destination</p>
                    </div>
                    <div class="content">
                        <h2 style="color: #2D3748;">Order Confirmed! 🎉</h2>
                        <p>Thank you for your order, John Doe!</p>
                        <p>Order Number: <strong>ORD-2024-12345</strong></p>
                        <p>Order Total: <strong>Rs. 15,200</strong></p>
                        <a href="#" style="display: inline-block; background: #667eea; color: white; padding: 12px 30px; border-radius: 8px; text-decoration: none; font-weight: bold; margin-top: 20px;">
                            Track Your Order →
                        </a>
                    </div>
                    <div class="footer">
                        <p><strong>Bazario</strong></p>
                        <p>© 2024 Bazario. All rights reserved.</p>
                        <p>📧 yasirmughal4701@gmail.com | 📞 +92 322 4701887</p>
                    </div>
                </div>
            </body>
            </html>
          `);
        });
    }
  }, [templateId]);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/admin/email-templates')}
              className="text-gray-600 hover:text-gray-900 font-semibold"
            >
              ← Back to Templates
            </button>
            <span className="text-gray-300">|</span>
            <h1 className="text-xl font-bold text-gray-900">Email Preview</h1>
          </div>
          <button
            onClick={() => router.push(`/admin/email-templates/${templateId}`)}
            className="bg-purple-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-purple-700 transition-colors"
          >
            ✏️ Edit Template
          </button>
        </div>
      </div>

      {/* Preview Area */}
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <div className="mb-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>📧 Preview Mode:</strong> This is how the email will appear to recipients. All variables are replaced with sample data.
              </p>
            </div>
          </div>

          <iframe
            srcDoc={templateHtml}
            style={{ width: '100%', height: '800px', border: 'none' }}
            title="Email Preview"
          />
        </div>
      </div>
    </div>
  );
}

