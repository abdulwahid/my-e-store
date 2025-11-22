'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/contexts/cart-context';
import { useSettings } from '@/contexts/settings-context';
import { useToast } from '@/contexts/toast-context';
import { Copy, Upload, CreditCard, Smartphone, Building2, CheckCircle, Clock, AlertCircle, ArrowLeft, ShieldCheck, Truck } from 'lucide-react';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}


interface ShippingInfo {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zipCode: string;
}

interface PaymentProof {
  file: File | null;
  referenceNumber: string;
  amount: string;
  paymentMethod: 'bank_transfer' | 'jazzcash' | 'easypaisa';
  notes: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total, clearCart } = useCart();
  const { bankDetails } = useSettings();
  const { showToast } = useToast();
  const formRef = useRef<HTMLDivElement>(null);
  const paymentRef = useRef<HTMLDivElement>(null);
  
  const [shippingInfo, setShippingInfo] = useState<ShippingInfo>({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    zipCode: ''
  });
  
  const [paymentProof, setPaymentProof] = useState<PaymentProof>({
    file: null,
    referenceNumber: '',
    amount: total.toString(),
    paymentMethod: 'bank_transfer',
    notes: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [showPaymentSection, setShowPaymentSection] = useState(false);


  useEffect(() => {
    if (items.length === 0 && !orderPlaced) {
      router.push('/products');
    }
  }, [items, router, orderPlaced]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const ctx = gsap.context(() => {
      // Professional minimal animations - just fade in
      gsap.fromTo('.checkout-header', 
        { opacity: 0 },
        { opacity: 1, duration: 0.4, ease: 'power2.out' }
      );

      gsap.fromTo('.form-section', 
        { opacity: 0 },
        { opacity: 1, duration: 0.3, delay: 0.1, ease: 'power2.out' }
      );

      gsap.fromTo('.order-summary', 
        { opacity: 0 },
        { opacity: 1, duration: 0.3, delay: 0.15, ease: 'power2.out' }
      );
    });

    return () => ctx.revert();
  }, []);

  const animateToPayment = () => {
    if (typeof window === 'undefined') return;
    
    // Minimal animation for payment section
    gsap.fromTo('.payment-section',
      { opacity: 0 },
      { opacity: 1, duration: 0.3, ease: 'power2.out' }
    );
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast({
        type: 'success',
        title: 'Copied to Clipboard!',
        message: 'Payment details copied successfully.',
        duration: 2000
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Copy Failed',
        message: 'Unable to copy to clipboard. Please copy manually.',
        duration: 3000
      });
    }
  };

  const handleShippingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (shippingInfo.fullName && shippingInfo.email && shippingInfo.phone && shippingInfo.address) {
      try {
        setIsSubmitting(true);
        
        // Create order via API
        const orderData = {
          items: items.map(item => ({
            productId: item.productId, // Use actual productId, not cart item id
            quantity: item.quantity,
            price: parseFloat(item.price.toString().replace(/[PKRRs.,\s]/gi, '')) || 0,
          })),
          shippingAddress: shippingInfo,
          billingAddress: shippingInfo,
          subtotal: total,
          taxAmount: 0,
          shippingAmount: 150, // Default shipping
          discountAmount: 0,
          totalAmount: total + 150,
          userEmail: shippingInfo.email,
          paymentMethod: 'bank_transfer',
        };

        const response = await fetch('/api/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(orderData),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.error || 'Failed to create order');
        }

        // Store order ID and number for payment proof and tracking
        setOrderId(result.data.id);
        setOrderNumber(result.data.orderNumber);
        
        // Auto-select bank transfer as default
        setPaymentProof(prev => ({ 
          ...prev, 
          paymentMethod: 'bank_transfer',
          orderId: result.data.id 
        }));
        setShowPaymentSection(true);
        animateToPayment();
        
        // Show success toast
        showToast({
          type: 'success',
          title: 'Order Created Successfully!',
          message: `Order #${result.data.id} is ready for payment.`
        });
      } catch (error) {
        console.error('Order creation failed:', error);
        const errorMessage = error instanceof Error ? error.message : 'Failed to create order. Please try again.';
        showToast({
          type: 'error',
          title: 'Order Creation Failed',
          message: errorMessage
        });
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handlePaymentMethodSelect = (method: 'bank_transfer' | 'jazzcash' | 'easypaisa') => {
    setPaymentProof(prev => ({ ...prev, paymentMethod: method }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPaymentProof(prev => ({ ...prev, file }));
    }
  };

  const handleOrderSubmit = async () => {
    if (!paymentProof.file || !paymentProof.amount || !orderId) return;
    
    setIsSubmitting(true);
    
    try {
      // Upload payment proof
      const formData = new FormData();
      formData.append('orderId', orderId);
      formData.append('amount', paymentProof.amount);
      formData.append('notes', paymentProof.notes || '');
      formData.append('paymentProof', paymentProof.file);

      const response = await fetch('/api/payments/upload-proof', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to upload payment proof');
      }

      setOrderPlaced(true);
      clearCart();
      
      // Show success toast
      showToast({
        type: 'success',
        title: 'Payment Proof Uploaded!',
        message: 'Your order is being processed. You will receive an email confirmation.'
      });
    } catch (error) {
      console.error('Payment proof upload failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to submit payment proof. Please try again.';
      showToast({
        type: 'error',
        title: 'Upload Failed',
        message: errorMessage
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTrackOrder = () => {
    // Create a URL with pre-filled order lookup parameters
    const trackingUrl = `/orders?orderNumber=${encodeURIComponent(orderNumber)}&email=${encodeURIComponent(shippingInfo.email)}`;
    router.push(trackingUrl);
  };

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="container mx-auto px-4 py-16 max-w-2xl">
          <div className="text-center">
            <div className="w-24 h-24 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl">
              <CheckCircle className="h-12 w-12 text-white" />
          </div>
            
            <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent mb-4">
              Order Placed Successfully!
            </h1>
            
            <p className="text-xl text-slate-600 mb-8">
              Your order <span className="font-semibold text-blue-600">#{orderNumber}</span> has been received
            </p>
            
            <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-xl mb-8">
              <CardContent className="p-8">
                <div className="flex items-center gap-3 text-amber-700 mb-4">
                  <Clock className="h-6 w-6" />
                  <span className="text-lg font-semibold">Payment Under Review</span>
                </div>
                <p className="text-slate-600">
                  We'll verify your payment proof within 24 hours and update you via email.
                </p>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6 mb-8 text-left">
              <Card className="bg-white/50 backdrop-blur-sm border-0">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-slate-900 mb-3">Order Details</h3>
                  <div className="space-y-2 text-sm text-slate-600">
                    <p><strong>Total:</strong> Rs. {total.toLocaleString()}</p>
                    <p><strong>Payment:</strong> {paymentProof.paymentMethod.replace('_', ' ').toUpperCase()}</p>
                    <p><strong>Processing:</strong> 1-2 business days</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-white/50 backdrop-blur-sm border-0">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-slate-900 mb-3">What's Next?</h3>
                  <div className="space-y-2 text-sm text-slate-600">
                    <p>✓ Payment verification</p>
                    <p>✓ Order processing</p>
                    <p>✓ Shipping notification</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="flex gap-4 justify-center">
            <Button 
                onClick={() => router.push('/products')} 
              variant="outline"
                className="px-8 py-3 text-lg"
            >
              Continue Shopping
            </Button>
              <Button 
                onClick={handleTrackOrder} 
                className="px-8 py-3 text-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg"
              >
                Track Order
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="checkout-header bg-white/70 backdrop-blur-sm border-b border-white/20 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.back()}
                className="text-slate-600 hover:text-slate-900"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                  Secure Checkout
                </h1>
                <p className="text-slate-600 text-sm mt-1">Complete your order in just a few steps</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-green-600" />
                <span>SSL Secured</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-blue-600" />
                <span>Free Shipping</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-6xl">

        <div className="grid lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Shipping Information Form */}
            {!showPaymentSection && (
              <div className="form-section">
              <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-xl">
                <CardHeader className="pb-6">
                  <CardTitle className="text-2xl text-slate-900 flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">1</span>
                    </div>
                    Shipping Information
                  </CardTitle>
                  <p className="text-slate-600">Where should we send your order?</p>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleShippingSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="fullName" className="text-slate-700 font-medium">Full Name *</Label>
                        <Input
                          id="fullName"
                          value={shippingInfo.fullName}
                          onChange={(e) => setShippingInfo(prev => ({ ...prev, fullName: e.target.value }))}
                          className="border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                          placeholder="Enter your full name"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-slate-700 font-medium">Email Address *</Label>
                        <Input
                          id="email"
                          type="email"
                          value={shippingInfo.email}
                          onChange={(e) => setShippingInfo(prev => ({ ...prev, email: e.target.value }))}
                          className="border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                          placeholder="your@email.com"
                          required
                        />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="phone" className="text-slate-700 font-medium">Phone Number *</Label>
                  <Input
                          id="phone"
                          value={shippingInfo.phone}
                          onChange={(e) => setShippingInfo(prev => ({ ...prev, phone: e.target.value }))}
                          className="border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                          placeholder="+92 XXX XXXXXXX"
                          required
                  />
                </div>
                      <div className="space-y-2">
                        <Label htmlFor="city" className="text-slate-700 font-medium">City *</Label>
                  <Input
                          id="city"
                          value={shippingInfo.city}
                          onChange={(e) => setShippingInfo(prev => ({ ...prev, city: e.target.value }))}
                          className="border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                          placeholder="Karachi, Lahore, etc."
                          required
                  />
                </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address" className="text-slate-700 font-medium">Complete Address *</Label>
                      <Textarea
                        id="address"
                        value={shippingInfo.address}
                        onChange={(e) => setShippingInfo(prev => ({ ...prev, address: e.target.value }))}
                        className="border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                        placeholder="House/Flat number, Street, Area"
                        rows={3}
                        required
                  />
                </div>

                    <div className="w-full md:w-1/2 space-y-2">
                      <Label htmlFor="zipCode" className="text-slate-700 font-medium">Postal Code</Label>
                  <Input
                        id="zipCode"
                        value={shippingInfo.zipCode}
                        onChange={(e) => setShippingInfo(prev => ({ ...prev, zipCode: e.target.value }))}
                        className="border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                        placeholder="75000"
                  />
                </div>

                    <Button 
                      type="submit" 
                      className="w-full py-4 text-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-300"
                      disabled={!shippingInfo.fullName || !shippingInfo.email || !shippingInfo.phone || !shippingInfo.address}
                    >
                      Continue to Payment
                    </Button>
                  </form>
                </CardContent>
              </Card>
              </div>
            )}

            {/* Payment Section - Shows after form submission */}
            {showPaymentSection && (
              <div className="payment-section">
                <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-xl">
                  <CardHeader className="pb-6">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-2xl text-slate-900 flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
                          <span className="text-white font-bold text-sm">2</span>
                        </div>
                        Payment Information
                      </CardTitle>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowPaymentSection(false)}
                        className="text-slate-600 hover:text-slate-900"
                      >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Shipping
                      </Button>
                    </div>
                    <p className="text-slate-600">Complete your payment using your preferred method</p>
                  </CardHeader>
                  <CardContent className="space-y-8">
                    {/* Payment Method Selection */}
                    <div className="space-y-4">
                      <h3 className="font-semibold text-slate-900 text-lg">Choose Payment Method</h3>
                      <div className="grid gap-4">
                        <Button
                          variant={paymentProof.paymentMethod === 'bank_transfer' ? 'default' : 'outline'}
                          onClick={() => handlePaymentMethodSelect('bank_transfer')}
                          className="h-auto p-6 text-left justify-start border-2"
                        >
                          <Building2 className="h-8 w-8 mr-4 text-blue-600" />
                          <div>
                            <div className="font-semibold text-lg">Bank Transfer</div>
                            <div className="text-sm text-slate-600">Direct transfer to our bank account</div>
                </div>
                        </Button>

                        <Button
                          variant={paymentProof.paymentMethod === 'jazzcash' ? 'default' : 'outline'}
                          onClick={() => handlePaymentMethodSelect('jazzcash')}
                          className="h-auto p-6 text-left justify-start border-2"
                        >
                          <Smartphone className="h-8 w-8 mr-4 text-purple-600" />
                <div>
                            <div className="font-semibold text-lg">JazzCash</div>
                            <div className="text-sm text-slate-600">Mobile wallet payment</div>
                </div>
                        </Button>

                        <Button
                          variant={paymentProof.paymentMethod === 'easypaisa' ? 'default' : 'outline'}
                          onClick={() => handlePaymentMethodSelect('easypaisa')}
                          className="h-auto p-6 text-left justify-start border-2"
                        >
                          <Smartphone className="h-8 w-8 mr-4 text-green-600" />
                <div>
                            <div className="font-semibold text-lg">EasyPaisa</div>
                            <div className="text-sm text-slate-600">Mobile wallet payment</div>
                          </div>
                        </Button>
                </div>
              </div>

                    {/* Payment Details Display */}
                    {paymentProof.paymentMethod && (
                      <Card className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 border-blue-200 shadow-lg">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between mb-6">
                            <h3 className="font-bold text-slate-900 text-xl flex items-center gap-3">
                              <div className="bg-blue-100 p-2 rounded-lg">
                                <CreditCard className="h-6 w-6 text-blue-600" />
                              </div>
                              Payment Information
                            </h3>
                            <Badge 
                              variant="secondary" 
                              className="bg-green-100 text-green-800 border-green-200 px-3 py-1"
                            >
                              {paymentProof.paymentMethod === 'bank_transfer' ? 'Bank Transfer' :
                               paymentProof.paymentMethod === 'jazzcash' ? 'JazzCash' : 'EasyPaisa'}
                            </Badge>
                          </div>
                          
                          {paymentProof.paymentMethod === 'bank_transfer' && (
                            <div className="space-y-4">
                              {/* Bank Header */}
                              <div className="bg-white rounded-xl p-4 border-2 border-blue-100 shadow-sm">
                                <div className="flex items-center gap-3 mb-3">
                                  <div className="bg-blue-600 p-2 rounded-lg">
                                    <Building2 className="h-5 w-5 text-white" />
                                  </div>
                                  <div>
                                    <h4 className="font-bold text-slate-900 text-lg">{bankDetails.bankName}</h4>
                                    <p className="text-slate-600 text-sm">{bankDetails.branch}</p>
                                  </div>
                                </div>
                              </div>

                              {/* Account Details Grid */}
                              <div className="grid md:grid-cols-2 gap-4">
                                <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                                  <div className="flex items-center justify-between mb-2">
                                    <label className="text-sm font-semibold text-slate-600 uppercase tracking-wide">Account Title</label>
                                    <Button 
                                      size="sm" 
                                      variant="ghost" 
                                      onClick={() => copyToClipboard(bankDetails.accountTitle)}
                                      className="h-7 w-7 p-0 hover:bg-blue-100 rounded-lg"
                                      title="Copy account title"
                                    >
                                      <Copy className="h-3 w-3 text-slate-500" />
                                    </Button>
                                  </div>
                                  <p className="font-bold text-slate-900 text-lg">{bankDetails.accountTitle}</p>
                                </div>

                                <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                                  <div className="flex items-center justify-between mb-2">
                                    <label className="text-sm font-semibold text-slate-600 uppercase tracking-wide">Account Number</label>
                                    <Button 
                                      size="sm" 
                                      variant="ghost" 
                                      onClick={() => copyToClipboard(bankDetails.accountNumber)}
                                      className="h-7 w-7 p-0 hover:bg-blue-100 rounded-lg"
                                      title="Copy account number"
                                    >
                                      <Copy className="h-3 w-3 text-slate-500" />
                                    </Button>
                                  </div>
                                  <p className="font-mono font-bold text-slate-900 text-lg tracking-wider">{bankDetails.accountNumber}</p>
                                </div>

                                <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:shadow-md transition-shadow md:col-span-2">
                                  <div className="flex items-center justify-between mb-2">
                                    <label className="text-sm font-semibold text-slate-600 uppercase tracking-wide">IBAN (International Bank Account Number)</label>
                                    <Button 
                                      size="sm" 
                                      variant="ghost" 
                                      onClick={() => copyToClipboard(bankDetails.iban)}
                                      className="h-7 w-7 p-0 hover:bg-blue-100 rounded-lg"
                                      title="Copy IBAN"
                                    >
                                      <Copy className="h-3 w-3 text-slate-500" />
                                    </Button>
                                  </div>
                                  <p className="font-mono font-bold text-slate-900 text-lg tracking-wider">{bankDetails.iban}</p>
                                  <p className="text-xs text-slate-500 mt-1">Use this for international transfers</p>
                                </div>
                              </div>
                            </div>
                          )}

                          {(paymentProof.paymentMethod === 'jazzcash' || paymentProof.paymentMethod === 'easypaisa') && (
                            <div className="space-y-4">
                              {/* Mobile Wallet Header */}
                              <div className="bg-white rounded-xl p-4 border-2 border-purple-100 shadow-sm">
                                <div className="flex items-center gap-3 mb-3">
                                  <div className={`p-2 rounded-lg ${paymentProof.paymentMethod === 'jazzcash' ? 'bg-orange-500' : 'bg-green-500'}`}>
                                    <Smartphone className="h-5 w-5 text-white" />
                                  </div>
                                  <div>
                                    <h4 className="font-bold text-slate-900 text-lg">
                                      {paymentProof.paymentMethod === 'jazzcash' ? 'JazzCash' : 'EasyPaisa'} Mobile Wallet
                                    </h4>
                                    <p className="text-slate-600 text-sm">Mobile Payment Service</p>
                                  </div>
                                </div>
                              </div>

                              {/* Mobile Number */}
                              <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between mb-3">
                                  <label className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
                                    {paymentProof.paymentMethod === 'jazzcash' ? 'JazzCash' : 'EasyPaisa'} Number
                                  </label>
                                  <Button 
                                    size="sm" 
                                    variant="ghost" 
                                    onClick={() => copyToClipboard(paymentProof.paymentMethod === 'jazzcash' ? bankDetails.jazzCash : bankDetails.easyPaisa)}
                                    className="h-8 w-8 p-0 hover:bg-purple-100 rounded-lg"
                                    title="Copy mobile number"
                                  >
                                    <Copy className="h-4 w-4 text-slate-500" />
                                  </Button>
                                </div>
                                <p className="font-mono font-bold text-slate-900 text-2xl tracking-wider">
                                  {paymentProof.paymentMethod === 'jazzcash' ? bankDetails.jazzCash : bankDetails.easyPaisa}
                                </p>
                                <p className="text-xs text-slate-500 mt-2">Send money to this mobile number</p>
                              </div>
                            </div>
                          )}

                          {/* Payment Amount Card */}
                          <Card className="bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200 mt-6 shadow-sm">
                            <CardContent className="p-5">
                              <div className="flex items-center gap-4">
                                <div className="bg-amber-100 p-3 rounded-xl">
                                  <AlertCircle className="h-6 w-6 text-amber-600" />
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <p className="font-bold text-amber-900 text-lg mb-1">
                                        Total Amount to Pay
                                      </p>
                                      <p className="text-2xl font-black text-amber-800">
                                        Rs. {total.toLocaleString()}
                                      </p>
                                    </div>
                                    <Button 
                                      size="sm" 
                                      variant="ghost" 
                                      onClick={() => copyToClipboard(total.toString())}
                                      className="h-8 w-8 p-0 hover:bg-amber-100 rounded-lg"
                                      title="Copy amount"
                                    >
                                      <Copy className="h-4 w-4 text-amber-600" />
                                    </Button>
                                  </div>
                                  <p className="text-sm text-amber-700 mt-2">
                                    ⚠️ Please transfer exactly <strong>Rs. {total.toLocaleString()}</strong> and upload your payment screenshot below.
                                  </p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          {/* Instructions */}
                          <div className="bg-slate-50 rounded-xl p-4 mt-4 border border-slate-200">
                            <div className="flex items-start gap-3">
                              <ShieldCheck className="h-5 w-5 text-green-600 mt-0.5" />
                              <div>
                                <h5 className="font-semibold text-slate-900 mb-2">Payment Instructions</h5>
                                <ul className="text-sm text-slate-700 space-y-1">
                                  <li>• Transfer the exact amount shown above</li>
                                  <li>• Take a screenshot of your payment confirmation</li>
                                  <li>• Upload the screenshot in the section below</li>
                                  <li>• Your order will be processed after payment verification</li>
                                </ul>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Upload Payment Proof */}
                    {paymentProof.paymentMethod && (
                      <Card className="bg-white border-2 border-dashed border-slate-300">
                        <CardContent className="p-6">
                          <h3 className="font-semibold text-slate-900 text-lg mb-4 flex items-center gap-2">
                            <Upload className="h-5 w-5" />
                            Upload Payment Proof
                          </h3>

              <div className="space-y-4">
                            <div className="space-y-2">
                              <Label htmlFor="paymentFile" className="text-slate-700 font-medium">Payment Screenshot/Receipt *</Label>
                  <Input
                                id="paymentFile"
                                type="file"
                                accept="image/*,.pdf"
                                onChange={handleFileUpload}
                                className="border-slate-300 focus:border-blue-500 focus:ring-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                required
                              />
                              <p className="text-sm text-slate-500">
                                Upload screenshot or receipt (JPG, PNG, PDF - Max 5MB)
                              </p>
                </div>

                            <div className="grid md:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="amount" className="text-slate-700 font-medium">Amount Paid (Rs.) *</Label>
                    <Input
                                  id="amount"
                                  type="number"
                                  value={paymentProof.amount}
                                  onChange={(e) => setPaymentProof(prev => ({ ...prev, amount: e.target.value }))}
                                  className="border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                                  placeholder={total.toString()}
                                  required
                    />
                  </div>
                              <div className="space-y-2">
                                <Label htmlFor="reference" className="text-slate-700 font-medium">Transaction Reference</Label>
                    <Input
                                  id="reference"
                                  value={paymentProof.referenceNumber}
                                  onChange={(e) => setPaymentProof(prev => ({ ...prev, referenceNumber: e.target.value }))}
                                  className="border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                                  placeholder="Transaction ID (optional)"
                    />
                  </div>
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor="notes" className="text-slate-700 font-medium">Additional Notes</Label>
                              <Textarea
                                id="notes"
                                value={paymentProof.notes}
                                onChange={(e) => setPaymentProof(prev => ({ ...prev, notes: e.target.value }))}
                                className="border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                                rows={3}
                                placeholder="Any additional information about the payment (optional)"
                    />
                  </div>

                            <Button 
                              onClick={handleOrderSubmit}
                              disabled={!paymentProof.file || !paymentProof.amount || isSubmitting}
                              className="w-full py-4 text-lg bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all duration-300"
                            >
                              {isSubmitting ? (
                                <div className="flex items-center gap-2">
                                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                  Processing Order...
                                </div>
                              ) : (
                                <>
                                  <CheckCircle className="h-5 w-5 mr-2" />
                                  Complete Order
                                </>
                              )}
                            </Button>
                </div>
                        </CardContent>
                      </Card>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="order-summary sticky top-32">
              <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-xl text-slate-900">Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                {items.map((item) => (
                    <div key={item.id} className="flex justify-between items-center text-sm border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center text-xl">
                          {item.image.startsWith('http') || item.image.startsWith('/') ? (
                            <div className="w-full h-full rounded-lg bg-slate-200"></div>
                          ) : (
                            item.image
                          )}
                        </div>
                        <div className="flex-1">
                          <span className="font-medium text-slate-900 block">{item.name}</span>
                          <span className="text-slate-500 text-xs">Qty: {item.quantity}</span>
                    </div>
                      </div>
                      <span className="font-semibold text-slate-900">Rs. {(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                  
                  <div className="border-t border-slate-200 pt-4 space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-600">Subtotal:</span>
                      <span className="text-slate-900">Rs. {total.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-600">Shipping:</span>
                      <span className="text-green-600 font-medium">Free</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-600">Tax:</span>
                      <span className="text-slate-900">Rs. 0</span>
                  </div>
              </div>

                  <div className="border-t border-slate-200 pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-slate-900">Total:</span>
                      <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                        Rs. {total.toLocaleString()}
                  </span>
                </div>
                  </div>

                  {showPaymentSection && (
                    <div className="mt-6 pt-4 border-t border-slate-200">
                      <Badge 
                        className="w-full justify-center py-3 bg-gradient-to-r from-amber-100 to-orange-100 text-amber-800 border-amber-200"
                      >
                        <Clock className="h-4 w-4 mr-2" />
                        Awaiting Payment Proof
                      </Badge>
                    </div>
                  )}

                  <div className="mt-6 space-y-3 text-xs text-slate-500">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-green-500" />
                      <span>Your information is protected with SSL encryption</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Truck className="h-4 w-4 text-blue-500" />
                      <span>Free shipping on all orders</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>30-day money back guarantee</span>
                </div>
              </div>
                </CardContent>
              </Card>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
}
