'use client';

import { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon,
  Save,
  RefreshCw,
  Loader2,
  Globe,
  Mail,
  DollarSign,
  Truck,
  Shield,
  Bell,
  Palette,
  Database,
  Key,
  Users,
  Store,
  CreditCard, 
  MapPin,
  Phone,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';

interface SystemSettings {
  general?: {
    siteName?: string;
    siteDescription?: string;
    contactEmail?: string;
    supportPhone?: string;
    timezone?: string;
    currency?: string;
    language?: string;
  };
  payment?: {
    stripeEnabled?: boolean;
    stripePublicKey?: string;
    stripeSecretKey?: string;
    paypalEnabled?: boolean;
    paypalClientId?: string;
    paypalClientSecret?: string;
    razorpayEnabled?: boolean;
    razorpayKeyId?: string;
    razorpayKeySecret?: string;
  };
  shipping?: {
    freeShippingThreshold?: number;
    standardShippingRate?: number;
    expressShippingRate?: number;
    internationalShippingEnabled?: boolean;
    internationalShippingRate?: number;
  };
  notifications?: {
    emailNotifications?: boolean;
    smsNotifications?: boolean;
    orderNotifications?: boolean;
    marketingEmails?: boolean;
    securityAlerts?: boolean;
  };
  security?: {
    twoFactorRequired?: boolean;
    sessionTimeout?: number;
    maxLoginAttempts?: number;
    passwordMinLength?: number;
    requirePasswordComplexity?: boolean;
  };
  commission?: {
    defaultCommissionRate?: number;
    minimumPayoutAmount?: number;
    payoutSchedule?: string;
    commissionType?: string;
  };
}

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState<SystemSettings>({});
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);

      const response = await fetch('/api/admin/settings', {
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        setSettings(data.data || {});
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    try {
      setSaving(true);

      const response = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        setHasChanges(false);
        alert('Settings saved successfully!');
      } else {
        alert('Failed to save settings');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Error saving settings');
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = (category: keyof SystemSettings, key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
    setHasChanges(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="p-8">
          <div className="flex items-center justify-center h-64">
            <div className="flex items-center space-x-2">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
              <span className="text-lg text-gray-600">Loading settings...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">System Settings</h1>
              <p className="text-gray-600">Configure your platform settings and preferences</p>
        </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => fetchSettings()}
                disabled={loading}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2 disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>

              {hasChanges && (
                <button
                  onClick={saveSettings}
                  disabled={saving}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 overflow-x-auto">
              {[
                { id: 'general', label: 'General', icon: Globe },
                { id: 'payment', label: 'Payment', icon: CreditCard },
                { id: 'shipping', label: 'Shipping', icon: Truck },
                { id: 'notifications', label: 'Notifications', icon: Bell },
                { id: 'security', label: 'Security', icon: Shield },
                { id: 'commission', label: 'Commission', icon: DollarSign },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="h-5 w-5 inline mr-2" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
                </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6">
            {/* General Settings */}
            {activeTab === 'general' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">General Settings</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Site Name
                    </label>
                    <input
                      type="text"
                      value={settings.general?.siteName || ''}
                      onChange={(e) => updateSetting('general', 'siteName', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="My Store"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Contact Email
                    </label>
                    <input
                      type="email"
                      value={settings.general?.contactEmail || ''}
                      onChange={(e) => updateSetting('general', 'contactEmail', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="contact@mystore.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Support Phone
                    </label>
                    <input
                      type="tel"
                      value={settings.general?.supportPhone || ''}
                      onChange={(e) => updateSetting('general', 'supportPhone', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="+1 (555) 123-4567"
                    />
                </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Default Currency
                    </label>
                    <select
                      value={settings.general?.currency || 'USD'}
                      onChange={(e) => updateSetting('general', 'currency', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="USD">USD - US Dollar</option>
                      <option value="EUR">EUR - Euro</option>
                      <option value="GBP">GBP - British Pound</option>
                      <option value="PKR">PKR - Pakistani Rupee</option>
                    </select>
                    </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Timezone
                    </label>
                    <select
                      value={settings.general?.timezone || 'UTC'}
                      onChange={(e) => updateSetting('general', 'timezone', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">Eastern Time</option>
                      <option value="America/Chicago">Central Time</option>
                      <option value="America/Denver">Mountain Time</option>
                      <option value="America/Los_Angeles">Pacific Time</option>
                      <option value="Asia/Karachi">Pakistan Time</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Language
                    </label>
                    <select
                      value={settings.general?.language || 'en'}
                      onChange={(e) => updateSetting('general', 'language', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="en">English</option>
                      <option value="ur">Urdu</option>
                      <option value="ar">Arabic</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Site Description
                  </label>
                  <textarea
                    value={settings.general?.siteDescription || ''}
                    onChange={(e) => updateSetting('general', 'siteDescription', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="A comprehensive multi-vendor marketplace..."
                  />
                </div>
              </div>
            )}

            {/* Payment Settings */}
            {activeTab === 'payment' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">Payment Gateway Settings</h3>
                
                {/* Stripe */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-medium text-gray-900">Stripe</h4>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={settings.payment?.stripeEnabled || false}
                        onChange={(e) => updateSetting('payment', 'stripeEnabled', e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Enable</span>
                    </label>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Public Key
                      </label>
                      <input
                        type="text"
                        value={settings.payment?.stripePublicKey || ''}
                        onChange={(e) => updateSetting('payment', 'stripePublicKey', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="pk_..."
                      />
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Secret Key
                      </label>
                      <input
                        type="password"
                        value={settings.payment?.stripeSecretKey || ''}
                        onChange={(e) => updateSetting('payment', 'stripeSecretKey', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="sk_..."
                      />
                    </div>
                  </div>
                </div>

                {/* PayPal */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-medium text-gray-900">PayPal</h4>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={settings.payment?.paypalEnabled || false}
                        onChange={(e) => updateSetting('payment', 'paypalEnabled', e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Enable</span>
                    </label>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Client ID
                      </label>
                      <input
                        type="text"
                        value={settings.payment?.paypalClientId || ''}
                        onChange={(e) => updateSetting('payment', 'paypalClientId', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Client Secret
                      </label>
                      <input
                        type="password"
                        value={settings.payment?.paypalClientSecret || ''}
                        onChange={(e) => updateSetting('payment', 'paypalClientSecret', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
                </div>
            )}

            {/* Shipping Settings */}
            {activeTab === 'shipping' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">Shipping Settings</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Free Shipping Threshold ($)
                    </label>
                    <input
                      type="number"
                      value={settings.shipping?.freeShippingThreshold || ''}
                      onChange={(e) => updateSetting('shipping', 'freeShippingThreshold', parseFloat(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Standard Shipping Rate ($)
                    </label>
                    <input
                      type="number"
                      value={settings.shipping?.standardShippingRate || ''}
                      onChange={(e) => updateSetting('shipping', 'standardShippingRate', parseFloat(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="5.99"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Express Shipping Rate ($)
                    </label>
                    <input
                      type="number"
                      value={settings.shipping?.expressShippingRate || ''}
                      onChange={(e) => updateSetting('shipping', 'expressShippingRate', parseFloat(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="15.99"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      International Shipping Rate ($)
                    </label>
                    <input
                      type="number"
                      value={settings.shipping?.internationalShippingRate || ''}
                      onChange={(e) => updateSetting('shipping', 'internationalShippingRate', parseFloat(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="25.99"
                    />
                  </div>
                </div>

                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={settings.shipping?.internationalShippingEnabled || false}
                      onChange={(e) => updateSetting('shipping', 'internationalShippingEnabled', e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Enable International Shipping</span>
                  </label>
                </div>
              </div>
            )}

          {/* Notification Settings */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">Notification Settings</h3>
                
                <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                      <div className="font-medium text-gray-900">Email Notifications</div>
                      <div className="text-sm text-gray-500">Send notifications via email</div>
                    </div>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={settings.notifications?.emailNotifications || false}
                        onChange={(e) => updateSetting('notifications', 'emailNotifications', e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">SMS Notifications</div>
                      <div className="text-sm text-gray-500">Send notifications via SMS</div>
                    </div>
                    <label className="flex items-center">
                  <input
                    type="checkbox"
                        checked={settings.notifications?.smsNotifications || false}
                        onChange={(e) => updateSetting('notifications', 'smsNotifications', e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </label>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                      <div className="font-medium text-gray-900">Order Notifications</div>
                      <div className="text-sm text-gray-500">Notify admins about new orders</div>
                    </div>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={settings.notifications?.orderNotifications || false}
                        onChange={(e) => updateSetting('notifications', 'orderNotifications', e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Marketing Emails</div>
                      <div className="text-sm text-gray-500">Send promotional emails to customers</div>
                    </div>
                    <label className="flex items-center">
                  <input
                    type="checkbox"
                        checked={settings.notifications?.marketingEmails || false}
                        onChange={(e) => updateSetting('notifications', 'marketingEmails', e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </label>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                      <div className="font-medium text-gray-900">Security Alerts</div>
                      <div className="text-sm text-gray-500">Notify about security events</div>
                  </div>
                    <label className="flex items-center">
                  <input
                    type="checkbox"
                        checked={settings.notifications?.securityAlerts || false}
                        onChange={(e) => updateSetting('notifications', 'securityAlerts', e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Security Settings */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">Security Settings</h3>
                
                <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                      <div className="font-medium text-gray-900">Require Two-Factor Authentication</div>
                      <div className="text-sm text-gray-500">Force all admin users to use 2FA</div>
                    </div>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={settings.security?.twoFactorRequired || false}
                        onChange={(e) => updateSetting('security', 'twoFactorRequired', e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Require Password Complexity</div>
                      <div className="text-sm text-gray-500">Enforce strong password requirements</div>
                    </div>
                    <label className="flex items-center">
                  <input
                    type="checkbox"
                        checked={settings.security?.requirePasswordComplexity || false}
                        onChange={(e) => updateSetting('security', 'requirePasswordComplexity', e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Session Timeout (minutes)
                      </label>
                      <input
                        type="number"
                        value={settings.security?.sessionTimeout || ''}
                        onChange={(e) => updateSetting('security', 'sessionTimeout', parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="60"
                  />
                </div>

                <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Max Login Attempts
                      </label>
                      <input
                    type="number"
                        value={settings.security?.maxLoginAttempts || ''}
                        onChange={(e) => updateSetting('security', 'maxLoginAttempts', parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="5"
                      />
                </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Min Password Length
                      </label>
                      <input
                        type="number"
                        value={settings.security?.passwordMinLength || ''}
                        onChange={(e) => updateSetting('security', 'passwordMinLength', parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="8"
                      />
                    </div>
                  </div>
                </div>
                  </div>
            )}

            {/* Commission Settings */}
            {activeTab === 'commission' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">Commission Settings</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Default Commission Rate (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={settings.commission?.defaultCommissionRate || ''}
                      onChange={(e) => updateSetting('commission', 'defaultCommissionRate', parseFloat(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="10.0"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Minimum Payout Amount ($)
                    </label>
                    <input
                      type="number"
                      value={settings.commission?.minimumPayoutAmount || ''}
                      onChange={(e) => updateSetting('commission', 'minimumPayoutAmount', parseFloat(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Payout Schedule
                    </label>
                    <select
                      value={settings.commission?.payoutSchedule || 'monthly'}
                      onChange={(e) => updateSetting('commission', 'payoutSchedule', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Commission Type
                    </label>
                    <select
                      value={settings.commission?.commissionType || 'percentage'}
                      onChange={(e) => updateSetting('commission', 'commissionType', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="percentage">Percentage</option>
                      <option value="fixed">Fixed Amount</option>
                    </select>
                  </div>
                </div>
                    </div>
            )}
                </div>
        </div>
      </div>
    </div>
  );
}