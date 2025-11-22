'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Search, 
  Package, 
  AlertCircle,
  CheckCircle,
  Clock,
  Truck,
  Copy,
  ArrowLeft,
  Eye,
  Mail,
  Star
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '../../../src/contexts/toast-context';
import { Button } from '../../../src/components/ui/button';
import { Input } from '../../../src/components/ui/input';
import { Label } from '../../../src/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../../src/components/ui/card';
import { Badge } from '../../../src/components/ui/badge';
import { Alert, AlertDescription } from '../../../src/components/ui/alert';

interface OrderItem {
  id: string;
  skuId?: string;
  vendorId?: string;
  quantity: number;
  unitPrice: number;
  titleSnapshot?: string;
  imageUrlSnapshot?: string;
  // Legacy support for mock data
  name?: string;
  price?: string;
  image?: string;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  items: OrderItem[];
  total: number;
  subtotal?: number;
  tax?: number;
  shipping?: number;
  discount?: number;
  currency?: string;
  email: string;
  customerId?: string;
  createdAt: string;
  updatedAt?: string;
  shippingAddressId?: string;
  billingAddressId?: string;
  // Legacy support for mock data
  shippingAddress?: string;
  orderDate?: string;
  estimatedDelivery?: string;
  trackingNumber?: string;
  paymentMethod?: string;
  paymentProof?: string;
  customerEmail?: string;
  customerPhone?: string;
}


function OrdersPageContent({ searchParams }: { searchParams: { orderNumber?: string; email?: string } }) {
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [showLookupForm, setShowLookupForm] = useState(true);
  const [showOrdersList, setShowOrdersList] = useState(false);
  const [hasUrlParams, setHasUrlParams] = useState(false);
  const [initialized, setInitialized] = useState(false);
  
  const router = useRouter();
  const { showToast } = useToast();

  // Check for URL parameters and attempt direct order fetch
  useEffect(() => {
    const processUrlParams = () => {
      let urlOrderNumber = searchParams?.orderNumber || '';
      let urlEmail = searchParams?.email || '';
      
      // Also check client-side URL
      if (typeof window !== 'undefined') {
        const urlParams = new URLSearchParams(window.location.search);
        urlOrderNumber = urlOrderNumber || urlParams.get('orderNumber') || '';
        urlEmail = urlEmail || urlParams.get('email') || '';
      }
      
      console.log('Processing URL params:', { urlOrderNumber, urlEmail, searchParams });
      
      if (urlOrderNumber && urlEmail) {
        console.log('Found URL params, setting up direct lookup');
        setOrderNumber(urlOrderNumber);
        setEmail(urlEmail);
        setHasUrlParams(true);
        setShowLookupForm(false);
        setShowOrdersList(false);
        handleOrderLookupInternal(urlOrderNumber, urlEmail);
      } else {
        console.log('No valid URL params found, showing lookup form');
        setShowLookupForm(true);
        setShowOrdersList(false);
        setHasUrlParams(false);
      }
      setInitialized(true);
    };

    // Process immediately and also with a small delay
    processUrlParams();
    const timer = setTimeout(processUrlParams, 200);
    return () => clearTimeout(timer);
  }, [searchParams?.orderNumber, searchParams?.email]);

  const handleOrderLookupInternal = async (orderNum: string, emailAddr: string) => {
    console.log('Looking up order from database:', { orderNum, emailAddr });
    setLoading(true);
    setError('');

    try {
      // Basic validation
      if (!orderNum.trim() || !emailAddr.trim()) {
        throw new Error('Please enter both order number and email address');
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailAddr)) {
        throw new Error('Please enter a valid email address');
      }

      // Order number validation (should start with ORD-)
      if (!orderNum.trim().toUpperCase().startsWith('ORD-')) {
        throw new Error('Order number should start with "ORD-"');
      }

      // Call the real API instead of mock data
      const response = await fetch(
        `/api/orders/lookup?orderNumber=${encodeURIComponent(orderNum.trim())}&email=${encodeURIComponent(emailAddr.trim())}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Order not found or email does not match our records');
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server error: ${response.status}`);
      }

      const apiResponse = await response.json();
      console.log('Received API response:', apiResponse);
      
      // Extract order data from the API response wrapper
      const orderDetails = apiResponse.data || apiResponse;
      console.log('Extracted order details:', orderDetails);
      
      // Store order in sessionStorage for order details page
      sessionStorage.setItem('currentOrder', JSON.stringify(orderDetails));
      
      // Map backend response to frontend expected format
      const mappedOrder = {
        ...orderDetails,
        // Map backend 'email' to frontend 'customerEmail' if needed
        customerEmail: orderDetails.customerEmail || orderDetails.email,
        // Ensure numeric fields are properly formatted
        total: Number(orderDetails.total) || 0,
        subtotal: Number(orderDetails.subtotal) || 0,
        tax: Number(orderDetails.tax) || 0,
        shipping: Number(orderDetails.shipping) || 0,
        discount: Number(orderDetails.discount) || 0,
        // Handle date formatting
        orderDate: orderDetails.orderDate || (orderDetails.createdAt ? new Date(orderDetails.createdAt).toLocaleDateString() : undefined)
      };
      
      setOrder(mappedOrder);
      setShowLookupForm(false);
      setShowOrdersList(false);
    } catch (err: any) {
      console.error('Order lookup error:', err);
      setError(err.message || 'Failed to lookup order');
      // Only show lookup form if we don't have URL parameters
      if (!hasUrlParams) {
        setShowLookupForm(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        throw new Error('Please enter a valid email address');
      }

      // Fetch all orders for this email
      const response = await fetch(
        `/api/orders?email=${encodeURIComponent(email.trim())}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server error: ${response.status}`);
      }

      const result = await response.json();
      
      // Standard API response format: { success: true, data: [...], total: X }
      const fetchedOrders = result.data || [];
      
      if (fetchedOrders.length === 0) {
        throw new Error('No orders found for this email address');
      }

      setOrders(fetchedOrders);
      setShowLookupForm(false);
      setShowOrdersList(true);
    } catch (err: any) {
      console.error('Email search error:', err);
      setError(err.message || 'Failed to search orders');
    } finally {
      setLoading(false);
    }
  };


  const getStatusIcon = (status: string) => {
    if (!status) return <AlertCircle className="h-4 w-4" />;
    switch (status.toLowerCase()) {
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'payment_review':
        return <AlertCircle className="h-4 w-4" />;
      case 'confirmed':
        return <CheckCircle className="h-4 w-4" />;
      case 'shipped':
        return <Truck className="h-4 w-4" />;
      case 'delivered':
        return <Package className="h-4 w-4" />;
      case 'processing':
        return <Package className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    if (!status) return 'bg-gray-100 text-gray-800';
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'payment_review':
        return 'bg-orange-100 text-orange-800';
      case 'confirmed':
        return 'bg-blue-100 text-blue-800';
      case 'shipped':
        return 'bg-purple-100 text-purple-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'processing':
        return 'bg-indigo-100 text-indigo-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    if (!status) return 'Unknown Status';
    switch (status.toLowerCase()) {
      case 'payment_review':
        return 'Payment Under Review';
      case 'confirmed':
        return 'Order Confirmed';
      case 'shipped':
        return 'Shipped';
      case 'delivered':
        return 'Delivered';
      case 'processing':
        return 'Processing';
      default:
        return status.charAt(0).toUpperCase() + status.slice(1);
    }
  };

  const getPaymentStatusColor = (status: string) => {
    if (!status) return 'bg-gray-100 text-gray-800';
    switch (status.toLowerCase()) {
      case 'under_review':
        return 'bg-orange-100 text-orange-800';
      case 'verified':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast({ title: 'Success', message: 'Copied to clipboard!', type: 'success' });
    } catch (err: any) {
      showToast({ title: 'Error', message: 'Failed to copy to clipboard', type: 'error' });
    }
  };

  const handleBackToLookup = () => {
    setOrder(null);
    setOrders([]);
    setError('');
    setShowLookupForm(true);
    setShowOrdersList(false);
    setHasUrlParams(false);
    setOrderNumber('');
    setEmail('');
    router.push('/orders');
  };

  const handleViewOrder = (orderNumber: string, email: string) => {
    router.push(`/orders?orderNumber=${encodeURIComponent(orderNumber)}&email=${encodeURIComponent(email)}`);
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-24 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-lg text-gray-600">Looking up your order...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state when we have URL parameters but order not found
  if (hasUrlParams && error && !order && !loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-24 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          <Card className="border-red-200 bg-red-50">
            <CardHeader>
              <CardTitle className="text-red-800 flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Order Not Found
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-red-700">{error}</p>
              
              <div className="bg-white p-4 rounded-lg border border-red-200">
                <h3 className="font-semibold text-red-800 mb-2">Order Details Provided:</h3>
                <div className="space-y-1 text-sm">
                  <p><span className="font-medium">Order Number:</span> {searchParams?.orderNumber}</p>
                  <p><span className="font-medium">Email:</span> {searchParams?.email}</p>
                </div>
              </div>

              <div className="flex gap-3">
                <Button 
                  onClick={handleBackToLookup} 
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Try Different Order
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Order details view
  if (order && !showLookupForm) {
    return (
      <div className="min-h-screen bg-gray-50 pt-24 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Order Details</h1>
                <p className="text-gray-600 mt-1">View your order status and tracking information</p>
              </div>
              <Button 
                onClick={handleBackToLookup} 
                variant="outline"
                className="flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Search
              </Button>
            </div>
          </div>

          {/* Order Status Card */}
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl flex items-center gap-3">
                    Order {order.orderNumber}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyToClipboard(order.orderNumber)}
                      className="h-6 w-6 p-0"
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </CardTitle>
                  <p className="text-gray-600 mt-1">
                    Placed on {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : order.orderDate || 'Unknown date'}
                  </p>
                </div>
                <div className="text-right">
                  <Badge className={`${getStatusColor(order.status)} mb-2`}>
                    {getStatusIcon(order.status)}
                    <span className="ml-1">{getStatusText(order.status)}</span>
                  </Badge>
                  <div>
                    <Badge variant="outline" className={getPaymentStatusColor(order.paymentStatus)}>
                      Payment: {order.paymentStatus.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Order Details Grid */}
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            {/* Order Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Order Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm font-medium text-gray-600">Order Total</Label>
                  <p className="text-2xl font-bold text-green-600">Rs. {order.total.toLocaleString()}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">Payment Method</Label>
                  <p className="text-gray-900">{order.paymentMethod}</p>
                </div>
                {order.trackingNumber && (
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Tracking Number</Label>
                    <div className="flex items-center gap-2">
                      <p className="text-gray-900 font-mono">{order.trackingNumber}</p>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyToClipboard(order.trackingNumber!)}
                        className="h-6 w-6 p-0"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                )}
                {order.estimatedDelivery && (
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Estimated Delivery</Label>
                    <p className="text-gray-900">{order.estimatedDelivery}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Shipping Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="h-5 w-5" />
                  Shipping Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm font-medium text-gray-600">Delivery Address</Label>
                  <p className="text-gray-900">{order.shippingAddress}</p>
                </div>
                {order.customerEmail && (
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Email</Label>
                    <p className="text-gray-900">{order.customerEmail}</p>
                  </div>
                )}
                {order.customerPhone && (
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Phone</Label>
                    <p className="text-gray-900">{order.customerPhone}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle>Order Items ({order.items.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.items.map((item) => {
                  // Handle both new API format and legacy mock data format
                  const itemName = item.titleSnapshot || item.name || 'Unknown Product';
                  const itemImage = item.imageUrlSnapshot || item.image || '📦';
                  const itemPrice = item.unitPrice ? 
                    `Rs. ${(item.unitPrice * item.quantity).toLocaleString()}` : 
                    item.price || 'Price not available';
                  const unitPrice = item.unitPrice ? 
                    `Rs. ${item.unitPrice.toLocaleString()}` : 
                    item.price || 'N/A';
                  
                  // Extract productId for review button
                  const productId = item.productId || item.sku?.productId || item.sku?.product?.id;
                  const canReview = (order.status === 'DELIVERED' || order.status === 'FULFILLED') && productId;
                  const isShipped = order.status === 'SHIPPED' && productId;
                  
                  return (
                    <div key={item.id} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-4">
                          <div className="text-4xl">{itemImage}</div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{itemName}</h3>
                            <p className="text-gray-600">Quantity: {item.quantity}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">{itemPrice}</p>
                          <p className="text-sm text-gray-600">{unitPrice} per item</p>
                        </div>
                      </div>
                      
                      {/* Review Button - Only show for delivered/fulfilled orders */}
                      {canReview && (
                        <div className="mt-3 pt-3 border-t">
                          <Link href={`/products/${productId}/review?orderNumber=${encodeURIComponent(order.orderNumber)}&email=${encodeURIComponent(order.email || order.customerEmail || '')}`}>
                            <button className="flex items-center gap-2 px-4 py-2 border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors text-sm font-medium w-full justify-center">
                              <Star className="h-4 w-4" />
                              Write a Review
                            </button>
                          </Link>
                        </div>
                      )}

                      {/* Info banner for shipped orders */}
                      {isShipped && (
                        <div className="mt-3 pt-3 border-t flex items-center gap-2 text-sm text-gray-600">
                          <Clock className="h-4 w-4" />
                          <span>You can review this product once it's delivered</span>
                        </div>
                      )}
                    </div>
                  );
                })}
                
                {/* Total */}
                <div className="border-t pt-4 mt-4">
                  <div className="flex justify-between items-center text-xl font-bold">
                    <span>Total Amount:</span>
                    <span className="text-green-600">Rs. {order.total.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Orders list view
  if (showOrdersList && orders.length > 0) {
    return (
      <div className="min-h-screen bg-gray-50 pt-24 py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Your Orders</h1>
                <p className="text-gray-600 mt-1">Found {orders.length} order{orders.length !== 1 ? 's' : ''} for {email}</p>
              </div>
              <Button 
                onClick={handleBackToLookup} 
                variant="outline"
                className="flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                New Search
              </Button>
            </div>
          </div>

          {/* Orders Grid */}
          <div className="grid gap-6">
            {orders.map((orderItem) => (
              <Card key={orderItem.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-semibold text-gray-900">
                          {orderItem.orderNumber}
                        </h3>
                        <Badge className={getStatusColor(orderItem.status)}>
                          {getStatusIcon(orderItem.status)}
                          <span className="ml-1">{getStatusText(orderItem.status)}</span>
                        </Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">Order Date:</span>{' '}
                          {orderItem.createdAt ? new Date(orderItem.createdAt).toLocaleDateString() : 'N/A'}
                        </div>
                        <div>
                          <span className="font-medium">Items:</span> {orderItem.items?.length || 0}
                        </div>
                        <div>
                          <span className="font-medium">Total:</span>{' '}
                          <span className="text-green-600 font-semibold">
                            Rs. {orderItem.total.toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <div className="mt-2">
                        <Badge variant="outline" className={getPaymentStatusColor(orderItem.paymentStatus)}>
                          Payment: {orderItem.paymentStatus.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                    <div>
                      <Button
                        onClick={() => handleViewOrder(orderItem.orderNumber, email)}
                        className="flex items-center gap-2"
                      >
                        <Eye className="h-4 w-4" />
                        View Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Lookup form view
  return (
    <div className="min-h-screen bg-gray-50 pt-24 py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Find Your Orders</h1>
          <p className="text-gray-600">Enter your email to view all your orders</p>
        </div>

        {/* Main Lookup Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Search Orders by Email
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e: React.FormEvent) => handleEmailSearch(e)} className="space-y-4">
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1"
                  required
                />
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button 
                type="submit" 
                className="w-full" 
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4 mr-2" />
                    Find My Orders
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card className="mt-6 border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <h3 className="font-semibold text-blue-800 mb-2">📧 Order Tracking</h3>
            <div className="text-sm text-blue-700 space-y-2">
              <p>
                Enter the email address you used during checkout to view all your orders.
              </p>
              <p>
                💡 <strong>Tip:</strong> You can also access a specific order directly using the link from your order confirmation email.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="mt-8 text-center">
          <div className="flex items-center justify-center gap-4">
            <Package className="h-5 w-5 text-gray-400" />
            <span className="text-gray-500">Secure order tracking</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrdersPage({ 
  searchParams 
}: { 
  searchParams: { orderNumber?: string; email?: string } 
}) {
  // Pre-process searchParams to ensure they're available
  const processedParams = {
    orderNumber: searchParams?.orderNumber || '',
    email: searchParams?.email || ''
  };
  
  return <OrdersPageContent searchParams={processedParams} />;
}