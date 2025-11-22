'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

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

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  description: string;
  lastModified: string;
  status: 'active' | 'draft';
  category: string;
}

export default function EmailTemplatesPage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [toast, setToast] = useState<{ message: string; description: string; type: 'success' | 'error' } | null>(null);
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [testEmail, setTestEmail] = useState('');

  const showToast = (message: string, description: string, type: 'success' | 'error') => {
    setToast({ message, description, type });
    setTimeout(() => setToast(null), 3000);
  };

  const templates: EmailTemplate[] = [
    {
      id: 'order-confirmation',
      name: 'Order Confirmation',
      subject: '✅ Order Confirmed - {{orderNumber}} | Bazario',
      description: 'Sent to customers when their order is successfully placed',
      lastModified: '2024-10-09',
      status: 'active',
      category: 'orders',
    },
    {
      id: 'order-shipped',
      name: 'Order Shipped',
      subject: '📦 Your Order Has Been Shipped - {{orderNumber}}',
      description: 'Sent when vendor marks order as shipped',
      lastModified: '2024-10-09',
      status: 'draft',
      category: 'orders',
    },
    {
      id: 'order-delivered',
      name: 'Order Delivered',
      subject: '✅ Order Delivered - {{orderNumber}}',
      description: 'Sent when order is marked as delivered',
      lastModified: '2024-10-09',
      status: 'draft',
      category: 'orders',
    },
    {
      id: 'payment-received',
      name: 'Payment Received',
      subject: '💰 Payment Confirmed for Order {{orderNumber}}',
      description: 'Sent to vendor when admin confirms payment',
      lastModified: '2024-10-09',
      status: 'draft',
      category: 'payments',
    },
    {
      id: 'vendor-welcome',
      name: 'Vendor Welcome',
      subject: '🎉 Welcome to Bazario - Start Selling Today!',
      description: 'Sent when a new vendor account is approved',
      lastModified: '2024-10-09',
      status: 'draft',
      category: 'vendors',
    },
    {
      id: 'vendor-payment',
      name: 'Vendor Payment',
      subject: '💵 Payment Transfer Confirmation',
      description: 'Sent to vendor when super admin transfers payment',
      lastModified: '2024-10-09',
      status: 'draft',
      category: 'vendors',
    },
    {
      id: 'low-stock-alert',
      name: 'Low Stock Alert',
      subject: '⚠️ Low Stock Alert - {{productName}}',
      description: 'Sent to vendor when product stock is low',
      lastModified: '2024-10-09',
      status: 'draft',
      category: 'inventory',
    },
    {
      id: 'review-notification',
      name: 'New Review Notification',
      subject: '⭐ New Review on {{productName}}',
      description: 'Sent to vendor when customer leaves a review',
      lastModified: '2024-10-09',
      status: 'draft',
      category: 'reviews',
    },
  ];

  const categories = [
    { value: 'all', label: 'All Templates' },
    { value: 'orders', label: 'Orders' },
    { value: 'payments', label: 'Payments' },
    { value: 'vendors', label: 'Vendors' },
    { value: 'inventory', label: 'Inventory' },
    { value: 'reviews', label: 'Reviews' },
  ];

  const filteredTemplates = templates.filter((template) => {
    const matchesSearch =
      template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || template.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const handleEditTemplate = (templateId: string) => {
    router.push(`/admin/email-templates/${templateId}`);
  };

  const handlePreviewTemplate = (templateId: string) => {
    router.push(`/admin/email-templates/${templateId}/preview`);
  };

  const handleTestSend = (templateId: string) => {
    setSelectedTemplateId(templateId);
    setIsTestModalOpen(true);
  };

  const sendTestEmail = async () => {
    if (!testEmail || !testEmail.includes('@')) {
      showToast('⚠️ Invalid Email', 'Please enter a valid email address', 'error');
      return;
    }
    
    const template = templates.find(t => t.id === selectedTemplateId);
    
    try {
      const response = await fetch('/api/admin/emails/test-template', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: testEmail,
          templateId: selectedTemplateId,
        }),
      });

      const result = await response.json();

      if (result.ok) {
        showToast('📨 Test Email Sent!', `"${template?.name}" sent to ${testEmail}`, 'success');
        setIsTestModalOpen(false);
        setTestEmail('');
        setSelectedTemplateId('');
      } else {
        showToast('❌ Send Failed', result.error?.message || 'Failed to send test email', 'error');
      }
    } catch (error) {
      console.error('Test email error:', error);
      showToast('❌ Send Failed', 'Network error. Please try again.', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">📧 Email Templates</h1>
              <p className="text-purple-100">Manage and customize your email notifications</p>
            </div>
            <button
              onClick={() => router.push('/admin/email-templates/new')}
              className="bg-white text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-purple-50 transition-colors shadow-lg"
            >
              + Create Template
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Total Templates</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{templates.length}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <span className="text-2xl">📧</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Active</p>
                <p className="text-3xl font-bold text-green-600 mt-1">
                  {templates.filter((t) => t.status === 'active').length}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <span className="text-2xl">✅</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Drafts</p>
                <p className="text-3xl font-bold text-yellow-600 mt-1">
                  {templates.filter((t) => t.status === 'draft').length}
                </p>
              </div>
              <div className="bg-yellow-100 p-3 rounded-lg">
                <span className="text-2xl">📝</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Categories</p>
                <p className="text-3xl font-bold text-purple-600 mt-1">
                  {categories.length - 1}
                </p>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <span className="text-2xl">🏷️</span>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Templates
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, subject, or description..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                {categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Templates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((template) => (
            <div
              key={template.id}
              className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group"
            >
              {/* Template Header */}
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-6 border-b border-gray-100">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-900 mb-1">{template.name}</h3>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        template.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {template.status === 'active' ? '✅ Active' : '📝 Draft'}
                    </span>
                  </div>
                  <span className="text-2xl ml-2">
                    {template.category === 'orders' && '📦'}
                    {template.category === 'payments' && '💰'}
                    {template.category === 'vendors' && '🏪'}
                    {template.category === 'inventory' && '📊'}
                    {template.category === 'reviews' && '⭐'}
                  </span>
                </div>
              </div>

              {/* Template Body */}
              <div className="p-6">
                <div className="mb-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                    Subject Line
                  </p>
                  <p className="text-sm text-gray-700 font-medium">{template.subject}</p>
                </div>

                <div className="mb-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                    Description
                  </p>
                  <p className="text-sm text-gray-600">{template.description}</p>
                </div>

                <div className="mb-6">
                  <p className="text-xs text-gray-400">
                    Last modified: {new Date(template.lastModified).toLocaleDateString()}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditTemplate(template.id)}
                    className="flex-1 bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-700 transition-colors text-sm"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => handlePreviewTemplate(template.id)}
                    className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-200 transition-colors text-sm"
                  >
                    👁️ Preview
                  </button>
                </div>

                <button
                  onClick={() => handleTestSend(template.id)}
                  className="w-full mt-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-lg font-semibold hover:bg-blue-100 transition-colors text-sm"
                >
                  📨 Test Send
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredTemplates.length === 0 && (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No templates found</h3>
            <p className="text-gray-600 mb-6">
              Try adjusting your search or filter criteria
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setFilterCategory('all');
              }}
              className="bg-purple-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-purple-700 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        )}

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
                    setSelectedTemplateId('');
                  }}
                  className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
                >
                  ×
                </button>
              </div>

              <p className="text-gray-600 mb-4">
                Enter an email address to receive a test version of{' '}
                <strong>{templates.find(t => t.id === selectedTemplateId)?.name}</strong>.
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
                    setSelectedTemplateId('');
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
    </div>
  );
}

