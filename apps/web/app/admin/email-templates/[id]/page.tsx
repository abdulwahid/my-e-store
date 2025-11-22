'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

// Toast Component
const Toast = ({ message, description, type, onClose }: { message: string; description: string; type: 'success' | 'error'; onClose: () => void }) => (
  <div className="fixed top-4 right-4 z-[9999] animate-in slide-in-from-top">
    <div className={`rounded-lg shadow-lg p-4 min-w-[300px] border-2 ${
      type === 'success' ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'
    }`}>
      <div className="flex items-start gap-3">
        <span className="text-2xl">{type === 'success' ? '✅' : '❌'}</span>
        <div className="flex-1">
          <p className={`font-bold ${type === 'success' ? 'text-green-900' : 'text-red-900'}`}>{message}</p>
          <p className={`text-sm ${type === 'success' ? 'text-green-700' : 'text-red-700'}`}>{description}</p>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
      </div>
    </div>
  </div>
);

export default function EditEmailTemplatePage() {
  const router = useRouter();
  const params = useParams();
  const templateId = params.id as string;

  const [template, setTemplate] = useState({
    name: '',
    subject: '',
    description: '',
    category: 'orders',
    status: 'draft' as 'active' | 'draft',
    htmlContent: '',
    variables: [] as string[],
  });

  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [toast, setToast] = useState<{ message: string; description: string; type: 'success' | 'error' } | null>(null);
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [testEmail, setTestEmail] = useState('');

  const showToast = (message: string, description: string, type: 'success' | 'error') => {
    setToast({ message, description, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    // Load template data from API
    const loadTemplate = async () => {
      try {
        console.log('Loading template:', templateId);
        const response = await fetch(`/api/admin/email-templates/${templateId}`);
        const result = await response.json();

        console.log('Template API response:', result);

        if (result.ok && result.data) {
          console.log('Setting template data. HTML length:', result.data.htmlContent?.length);
          setTemplate({
            name: result.data.name || '',
            subject: result.data.subject || '',
            description: result.data.description || '',
            category: result.data.category || 'orders',
            status: result.data.status || 'draft',
            htmlContent: result.data.htmlContent || '',
            variables: result.data.variables || [],
          });
        } else {
          console.error('Failed to load template:', result.error);
          showToast('⚠️ Load Error', 'Failed to load template from database', 'error');
        }
      } catch (error) {
        console.error('Error loading template:', error);
        showToast('⚠️ Load Error', 'Network error while loading template', 'error');
      }
    };

    if (templateId) {
      loadTemplate();
    }
  }, [templateId]);

  const handleSave = async () => {
    if (!template.name || !template.subject) {
      showToast('⚠️ Validation Error', 'Please fill in all required fields', 'error');
      return;
    }

    try {
      const response = await fetch(`/api/admin/email-templates/${templateId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: template.name,
          subject: template.subject,
          description: template.description,
          category: template.category,
          status: template.status,
          htmlContent: template.htmlContent,
          variables: template.variables,
        }),
      });

      const result = await response.json();

      if (result.ok) {
        showToast('✅ Template Saved', `"${template.name}" has been saved successfully!`, 'success');
        
        // Show note about database implementation
        if (result.message?.includes('in-memory')) {
          setTimeout(() => {
            showToast('ℹ️ Note', 'Changes are currently stored in-memory. Database persistence coming soon!', 'error');
          }, 2000);
        }
        
        setTimeout(() => {
          router.push('/admin/email-templates');
        }, 3000);
      } else {
        showToast('❌ Save Failed', result.error?.message || 'Failed to save template', 'error');
      }
    } catch (error) {
      console.error('Save error:', error);
      showToast('❌ Save Failed', 'Network error. Please try again.', 'error');
    }
  };

  const handleTestSend = () => {
    setIsTestModalOpen(true);
  };

  const sendTestEmail = async () => {
    if (!testEmail || !testEmail.includes('@')) {
      showToast('⚠️ Invalid Email', 'Please enter a valid email address', 'error');
      return;
    }
    
    try {
      const response = await fetch('/api/admin/emails/test-template', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: testEmail,
          templateId: templateId,
        }),
      });

      const result = await response.json();

      if (result.ok) {
        showToast('📨 Test Email Sent!', `Template sent to ${testEmail}`, 'success');
        setIsTestModalOpen(false);
        setTestEmail('');
      } else {
        showToast('❌ Send Failed', result.error?.message || 'Failed to send test email', 'error');
      }
    } catch (error) {
      console.error('Test email error:', error);
      showToast('❌ Send Failed', 'Network error. Please try again.', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/admin/email-templates')}
                className="text-white hover:text-purple-200 transition-colors"
              >
                ← Back
              </button>
              <div>
                <h1 className="text-2xl font-bold text-white">Edit Email Template</h1>
                <p className="text-purple-200 text-sm">
                  {template.name || 'Untitled Template'}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleTestSend}
                className="bg-blue-500 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-600 transition-colors"
              >
                📨 Test Send
              </button>
              <button
                onClick={handleSave}
                className="bg-white text-purple-600 px-6 py-2 rounded-lg font-semibold hover:bg-purple-50 transition-colors"
              >
                💾 Save Template
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Sidebar - Template Settings */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-8">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Template Settings</h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Template Name
                  </label>
                  <input
                    type="text"
                    value={template.name}
                    onChange={(e) => setTemplate({ ...template, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject Line
                  </label>
                  <input
                    type="text"
                    value={template.subject}
                    onChange={(e) => setTemplate({ ...template, subject: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={template.description}
                    onChange={(e) => setTemplate({ ...template, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={template.category}
                    onChange={(e) => setTemplate({ ...template, category: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="orders">Orders</option>
                    <option value="payments">Payments</option>
                    <option value="vendors">Vendors</option>
                    <option value="inventory">Inventory</option>
                    <option value="reviews">Reviews</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={template.status}
                    onChange={(e) =>
                      setTemplate({ ...template, status: e.target.value as 'active' | 'draft' })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              {/* Available Variables */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h4 className="text-sm font-bold text-gray-900 mb-3">Available Variables</h4>
                  <div className="space-y-2">
                  {template.variables.map((variable) => (
                    <div
                      key={variable}
                      className="bg-gray-50 px-3 py-2 rounded-lg text-sm font-mono text-gray-700 hover:bg-purple-50 cursor-pointer transition-colors"
                      onClick={() => {
                        navigator.clipboard.writeText(variable);
                        showToast('📋 Copied!', `${variable} copied to clipboard`, 'success');
                      }}
                    >
                      {variable}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-3">Click to copy variable</p>
              </div>
            </div>
          </div>

          {/* Right Main Content - Editor/Preview */}
          <div className="lg:col-span-2">
            {/* Tabs */}
            <div className="bg-white rounded-t-xl shadow-md">
              <div className="flex border-b border-gray-200">
                <button
                  onClick={() => setActiveTab('edit')}
                  className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                    activeTab === 'edit'
                      ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  ✏️ Edit HTML
                </button>
                <button
                  onClick={() => setActiveTab('preview')}
                  className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                    activeTab === 'preview'
                      ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  👁️ Preview
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="bg-white rounded-b-xl shadow-md p-6" style={{ minHeight: '600px' }}>
              {activeTab === 'edit' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    HTML Content
                  </label>
                  <textarea
                    value={template.htmlContent}
                    onChange={(e) => setTemplate({ ...template, htmlContent: e.target.value })}
                    className="w-full h-[500px] px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 font-mono text-sm"
                    spellCheck={false}
                  />
                  <p className="text-sm text-gray-500 mt-2">
                    💡 Tip: Use variables like {template.variables[0]} in your HTML
                  </p>
                </div>
              ) : (
                <div>
                  <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-800">
                      <strong>Preview Mode:</strong> Variables are replaced with sample data
                    </p>
                  </div>
                  <div className="border-2 border-gray-200 rounded-lg overflow-hidden">
                    <iframe
                      srcDoc={template.htmlContent
                        .replace(/\{\{orderNumber\}\}/g, 'ORD-2024-12345')
                        .replace(/\{\{customerName\}\}/g, 'John Doe')
                        .replace(/\{\{customerEmail\}\}/g, 'customer@example.com')
                        .replace(/\{\{orderTotal\}\}/g, '15,200')
                        .replace(/\{\{orderDate\}\}/g, new Date().toLocaleDateString())
                        .replace(/\{\{trackingUrl\}\}/g, 'http://localhost:3000/orders')}
                      style={{ width: '100%', height: '500px', border: 'none' }}
                      title="Email Preview"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Test Email Modal */}
      {isTestModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-in zoom-in-95">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">📨 Send Test Email</h3>
              <button
                onClick={() => {
                  setIsTestModalOpen(false);
                  setTestEmail('');
                }}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
              >
                ×
              </button>
            </div>

            <p className="text-gray-600 mb-4">
              Enter an email address to receive a test version of this template.
            </p>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                autoFocus
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    sendTestEmail();
                  }
                }}
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setIsTestModalOpen(false);
                  setTestEmail('');
                }}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={sendTestEmail}
                className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors"
              >
                Send Test
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          description={toast.description}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

