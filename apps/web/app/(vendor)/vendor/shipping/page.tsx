'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useVendorAuth } from '@/contexts/vendor-auth-context';
import { 
  Truck, 
  Shield, 
  Save, 
  Settings, 
  Package, 
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Plus,
  X
} from 'lucide-react';

interface ShippingSettings {
  freeShippingThreshold: number | null;
  shippingCost: number;
  estimatedDeliveryDays: string;
  expressDeliveryAvailable: boolean;
  trackingProvided: boolean;
}

interface ReturnsSettings {
  returnPolicyDays: number;
  warrantyPeriod: string;
  freeReturnShipping: boolean;
  restockingFeePercentage: number;
  returnConditions: string[];
  warrantyTerms: string[];
}

export default function VendorShippingPage() {
  const { isAuthenticated } = useVendorAuth();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [shippingSettings, setShippingSettings] = useState<ShippingSettings>({
    freeShippingThreshold: 2000,
    shippingCost: 150,
    estimatedDeliveryDays: '2-3',
    expressDeliveryAvailable: true,
    trackingProvided: true
  });

  const [returnsSettings, setReturnsSettings] = useState<ReturnsSettings>({
    returnPolicyDays: 30,
    warrantyPeriod: '1 year',
    freeReturnShipping: true,
    restockingFeePercentage: 0,
    returnConditions: ['Items must be in original condition', 'Items must include original packaging'],
    warrantyTerms: ['Manufacturer warranty covers defects', 'Does not cover physical damage']
  });

  useEffect(() => {
    if (isAuthenticated) {
      loadSettings();
    }
  }, [isAuthenticated]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      // TODO: Load from API
      // const response = await vendorApiClient.getShippingSettings();
      // setShippingSettings(response.shipping);
      // setReturnsSettings(response.returns);
    } catch (err) {
      setError('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    try {
      setSaving(true);
      setError('');
      
      // TODO: Save to API
      // await vendorApiClient.updateShippingSettings({
      //   shipping: shippingSettings,
      //   returns: returnsSettings
      // });
      
      setMessage('Settings saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const addReturnCondition = () => {
    setReturnsSettings(prev => ({
      ...prev,
      returnConditions: [...prev.returnConditions, '']
    }));
  };

  const updateReturnCondition = (index: number, value: string) => {
    setReturnsSettings(prev => ({
      ...prev,
      returnConditions: prev.returnConditions.map((condition, i) => 
        i === index ? value : condition
      )
    }));
  };

  const removeReturnCondition = (index: number) => {
    setReturnsSettings(prev => ({
      ...prev,
      returnConditions: prev.returnConditions.filter((_, i) => i !== index)
    }));
  };

  const addWarrantyTerm = () => {
    setReturnsSettings(prev => ({
      ...prev,
      warrantyTerms: [...prev.warrantyTerms, '']
    }));
  };

  const updateWarrantyTerm = (index: number, value: string) => {
    setReturnsSettings(prev => ({
      ...prev,
      warrantyTerms: prev.warrantyTerms.map((term, i) => 
        i === index ? value : term
      )
    }));
  };

  const removeWarrantyTerm = (index: number) => {
    setReturnsSettings(prev => ({
      ...prev,
      warrantyTerms: prev.warrantyTerms.filter((_, i) => i !== index)
    }));
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600">Please sign in to access vendor settings.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
              <Settings className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Shipping & Returns Settings</h1>
              <p className="text-gray-600">Manage your shipping policies and return conditions</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="max-w-5xl mx-auto">
          {/* Status Messages */}
          {message && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3 mb-6">
              <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
              <span className="text-green-800">{message}</span>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3 mb-6">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
              <span className="text-red-800">{error}</span>
            </div>
          )}

          <Tabs defaultValue="shipping" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="shipping" className="flex items-center gap-2">
              <Truck className="h-4 w-4" />
              Shipping Settings
            </TabsTrigger>
            <TabsTrigger value="returns" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Returns & Warranty
            </TabsTrigger>
          </TabsList>

          {/* Shipping Settings */}
          <TabsContent value="shipping" className="mt-6">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Truck className="h-5 w-5 text-blue-600" />
                  Shipping Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Free Shipping Threshold (PKR)
                    </label>
                    <input
                      type="number"
                      value={shippingSettings.freeShippingThreshold || ''}
                      onChange={(e) => setShippingSettings(prev => ({
                        ...prev,
                        freeShippingThreshold: e.target.value ? Number(e.target.value) : null
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., 2000 (Leave empty for no free shipping)"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Orders above this amount will get free shipping
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Standard Shipping Cost (PKR)
                    </label>
                    <input
                      type="number"
                      value={shippingSettings.shippingCost}
                      onChange={(e) => setShippingSettings(prev => ({
                        ...prev,
                        shippingCost: Number(e.target.value) || 0
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., 150"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Shipping cost for orders below free shipping threshold
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Estimated Delivery Time
                    </label>
                    <input
                      type="text"
                      value={shippingSettings.estimatedDeliveryDays}
                      onChange={(e) => setShippingSettings(prev => ({
                        ...prev,
                        estimatedDeliveryDays: e.target.value
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., 2-3, 1-2, 3-5"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Business days for standard delivery
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="expressDelivery"
                        checked={shippingSettings.expressDeliveryAvailable}
                        onChange={(e) => setShippingSettings(prev => ({
                          ...prev,
                          expressDeliveryAvailable: e.target.checked
                        }))}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <label htmlFor="expressDelivery" className="text-sm font-medium text-gray-700">
                        Express delivery available
                      </label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="trackingProvided"
                        checked={shippingSettings.trackingProvided}
                        onChange={(e) => setShippingSettings(prev => ({
                          ...prev,
                          trackingProvided: e.target.checked
                        }))}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <label htmlFor="trackingProvided" className="text-sm font-medium text-gray-700">
                        Provide tracking information
                      </label>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Returns Settings */}
          <TabsContent value="returns" className="mt-6">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Shield className="h-5 w-5 text-blue-600" />
                  Returns & Warranty Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Return Policy (Days)
                    </label>
                    <input
                      type="number"
                      value={returnsSettings.returnPolicyDays}
                      onChange={(e) => setReturnsSettings(prev => ({
                        ...prev,
                        returnPolicyDays: Number(e.target.value) || 0
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., 30"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Number of days customers can return items
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Warranty Period
                    </label>
                    <input
                      type="text"
                      value={returnsSettings.warrantyPeriod}
                      onChange={(e) => setReturnsSettings(prev => ({
                        ...prev,
                        warrantyPeriod: e.target.value
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., 1 year, 6 months, 2 years"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Warranty coverage period
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Restocking Fee (%)
                    </label>
                    <input
                      type="number"
                      value={returnsSettings.restockingFeePercentage}
                      onChange={(e) => setReturnsSettings(prev => ({
                        ...prev,
                        restockingFeePercentage: Number(e.target.value) || 0
                      }))}
                      min="0"
                      max="100"
                      step="0.1"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., 0, 10, 15"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Percentage fee for returns (0 for no fee)
                    </p>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="freeReturnShipping"
                      checked={returnsSettings.freeReturnShipping}
                      onChange={(e) => setReturnsSettings(prev => ({
                        ...prev,
                        freeReturnShipping: e.target.checked
                      }))}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <label htmlFor="freeReturnShipping" className="text-sm font-medium text-gray-700">
                      Provide free return shipping
                    </label>
                  </div>
                </div>

                {/* Return Conditions */}
                <div className="pt-4 border-t border-gray-200">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Return Conditions
                  </label>
                  <div className="space-y-3">
                    {returnsSettings.returnConditions.map((condition, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          type="text"
                          value={condition}
                          onChange={(e) => updateReturnCondition(index, e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="e.g., Items must be in original condition"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeReturnCondition(index)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 flex-shrink-0"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addReturnCondition}
                      className="mt-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Condition
                    </Button>
                  </div>
                </div>

                {/* Warranty Terms */}
                <div className="pt-4 border-t border-gray-200">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Warranty Terms
                  </label>
                  <div className="space-y-3">
                    {returnsSettings.warrantyTerms.map((term, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          type="text"
                          value={term}
                          onChange={(e) => updateWarrantyTerm(index, e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="e.g., Covers manufacturing defects"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeWarrantyTerm(index)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 flex-shrink-0"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addWarrantyTerm}
                      className="mt-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Warranty Term
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Save Button */}
        <div className="flex justify-end items-center gap-4 mt-8 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            Changes will be applied to all future orders
          </p>
          <Button
            onClick={saveSettings}
            disabled={saving}
            size="lg"
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-sm hover:shadow transition-all flex items-center gap-2"
          >
            {saving ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Settings
              </>
            )}
          </Button>
        </div>
        </div>
      </div>
    </div>
  );
}