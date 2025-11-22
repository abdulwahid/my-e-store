'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Package, Truck, MapPin, CreditCard, Download, Copy, AlertCircle, CheckCircle, Clock, Eye, Star } from 'lucide-react';
import { useToast } from '@/contexts/toast-context';
import Link from 'next/link';

interface OrderItem {
  id: number;
  name: string;
  price: string;
  quantity: number;
  image: string;
  productId?: string;
  skuId?: string;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  items: OrderItem[];
  total: number;
  shippingAddress: string;
  orderDate: string;
  estimatedDelivery?: string;
  trackingNumber?: string;
  paymentMethod: string;
  paymentProof?: string;
  customerEmail?: string;
  customerPhone?: string;
}

export default function OrderDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (params.id) {
      fetchOrder(params.id as string);
    }
  }, [params.id]);

  const fetchOrder = async (orderId: string) => {
    try {
      setLoading(true);
      setError(null);

      // Try to get from session storage first (from order lookup)
      const storedOrder = sessionStorage.getItem('currentOrder');
      if (storedOrder) {
        const parsed = JSON.parse(storedOrder);
        if (parsed.orderNumber === orderId || parsed.id === orderId) {
          // Transform API data to component format
          const transformedOrder: Order = {
            id: parsed.id,
            orderNumber: parsed.orderNumber,
            status: parsed.status,
            paymentStatus: parsed.paymentStatus,
            items: parsed.items?.map((item: any, index: number) => {
              // Extract productId from multiple possible locations
              const productId = item.productId || 
                               item.sku?.productId || 
                               item.sku?.product?.id;
              
              console.log('Order item transformation:', {
                itemId: item.id,
                productId,
                hasSku: !!item.sku,
                skuProductId: item.sku?.productId,
                nestedProductId: item.sku?.product?.id
              });
              
              return {
                id: item.id || index,
                name: item.sku?.product?.title || item.titleSnapshot || 'Unknown Product',
                price: `Rs. ${(parseFloat(item.unitPrice) * item.quantity).toLocaleString()}`,
                quantity: item.quantity,
                image: '📦',
                productId: productId,
                skuId: item.skuId
              };
            }) || [],
            total: parseFloat(parsed.total),
            shippingAddress: parsed.shippingAddress?.addressLine1 || 'N/A',
            orderDate: new Date(parsed.createdAt).toLocaleDateString(),
            paymentMethod: parsed.paymentMethod || 'N/A',
            customerEmail: parsed.email
          };
          
          console.log('Final transformed order:', transformedOrder);
          setOrder(transformedOrder);
          return;
        }
      }

      // Fallback to mock data if no stored order
      const mockOrder = getMockOrder(orderId);
      if (!mockOrder) {
        setError('Order not found. Please search for your order using the order lookup page.');
        return;
      }
      setOrder(mockOrder);
    } catch (err) {
      console.error('Failed to fetch order:', err);
      setError('Failed to load order details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getMockOrder = (orderId: string): Order | null => {
    const mockOrders: Order[] = [
      {
        id: '1',
        orderNumber: 'ORD-1703123456',
        status: 'payment_review',
        paymentStatus: 'under_review',
        items: [
          { id: 1, name: 'Premium Wireless Headphones', price: 'Rs. 15,000', quantity: 1, image: '🎧' },
          { id: 2, name: 'Smart Phone Case', price: 'Rs. 2,500', quantity: 2, image: '📱' }
        ],
        total: 20000,
        shippingAddress: '123 Main Street, Karachi, Pakistan',
        orderDate: '2024-01-15',
        paymentMethod: 'Bank Transfer',
        paymentProof: 'payment-screenshot-1.jpg',
        customerEmail: 'customer@example.com',
        customerPhone: '+92-300-1234567'
      },
      {
        id: '2',
        orderNumber: 'ORD-1703123457',
        status: 'shipped',
        paymentStatus: 'verified',
        items: [
          { id: 3, name: 'Gaming Chair', price: 'Rs. 25,000', quantity: 1, image: '🪑' }
        ],
        total: 25000,
        shippingAddress: '456 Second Street, Lahore, Pakistan',
        orderDate: '2024-01-10',
        estimatedDelivery: '2024-01-20',
        trackingNumber: 'TRK123456789',
        paymentMethod: 'JazzCash',
        customerEmail: 'customer2@example.com',
        customerPhone: '+92-300-7654321'
      },
      {
        id: '3',
        orderNumber: 'ORD-1703123458',
        status: 'delivered',
        paymentStatus: 'verified',
        items: [
          { id: 4, name: 'Laptop Stand', price: 'Rs. 8,000', quantity: 1, image: '💻' },
          { id: 5, name: 'Wireless Mouse', price: 'Rs. 3,500', quantity: 1, image: '🖱️' }
        ],
        total: 11500,
        shippingAddress: '789 Third Street, Islamabad, Pakistan',
        orderDate: '2024-01-05',
        estimatedDelivery: '2024-01-15',
        trackingNumber: 'TRK123456790',
        paymentMethod: 'EasyPaisa',
        customerEmail: 'customer3@example.com',
        customerPhone: '+92-300-9876543'
      }
    ];

    return mockOrders.find(order => order.id === orderId) || null;
  };

  const getStatusIcon = (status: string) => {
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
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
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
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status.toLowerCase()) {
      case 'payment_review':
        return 'Payment Under Review';
      case 'confirmed':
        return 'Order Confirmed';
      case 'shipped':
        return 'Shipped';
      case 'delivered':
        return 'Delivered';
      default:
        return status.charAt(0).toUpperCase() + status.slice(1);
    }
  };

  const getPaymentStatusColor = (status: string) => {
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
      showToast('Copied to clipboard!', 'success');
    } catch (err) {
      console.error('Failed to copy text: ', err);
      showToast('Failed to copy to clipboard', 'error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="space-y-4">
              <div className="h-32 bg-gray-200 rounded"></div>
              <div className="h-48 bg-gray-200 rounded"></div>
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          <Button 
            onClick={() => router.back()} 
            variant="ghost" 
            className="mb-6 hover:bg-gray-100"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          
          <Card>
            <CardContent className="text-center py-12">
              <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Order Not Found</h3>
              <p className="text-gray-600 mb-4">
                {error || 'The order you are looking for does not exist or you do not have permission to view it.'}
              </p>
              <Button 
                onClick={() => router.push('/products')}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Continue Shopping
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <Button 
          onClick={() => router.back()} 
          variant="ghost" 
          className="mb-6 hover:bg-gray-100"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        <div className="space-y-6">
          {/* Order Header */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-bold">Order #{order.orderNumber}</CardTitle>
                  <p className="text-gray-600 mt-1">Placed on {new Date(order.orderDate).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}</p>
                </div>
                <div className="text-right">
                  <Badge className={`${getStatusColor(order.status)} border-0 mb-2`}>
                    {getStatusIcon(order.status)}
                    <span className="ml-2">{getStatusText(order.status)}</span>
                  </Badge>
                  <br />
                  <Badge className={`${getPaymentStatusColor(order.paymentStatus)} border-0`}>
                    Payment: {order.paymentStatus.replace('_', ' ')}
                  </Badge>
                </div>
              </div>
            </CardHeader>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Order Items
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.items.map((item) => {
                    const canReview = order.status === 'DELIVERED' || order.status === 'FULFILLED';
                    
                    return (
                      <div key={item.id} className="py-3 border-b last:border-b-0">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="text-2xl">{item.image}</div>
                            <div>
                              <h4 className="font-medium">{item.name}</h4>
                              <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                            </div>
                          </div>
                          <p className="font-semibold">{item.price}</p>
                        </div>

                        {/* Review Button - Only show for delivered orders */}
                        {canReview && item.productId && (
                          <div className="mt-3">
                            <Link href={`/products/${item.productId}?review=true`}>
                              <button className="flex items-center gap-2 px-4 py-2 border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors text-sm font-medium">
                                <Star className="h-4 w-4" />
                                Write a Review
                              </button>
                            </Link>
                          </div>
                        )}

                        {/* Info banner for shipped orders */}
                        {order.status === 'SHIPPED' && item.productId && (
                          <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                            <Clock className="h-4 w-4" />
                            <span>You can review this product once it's delivered</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  <div className="pt-4 border-t">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-lg">Total:</span>
                      <span className="font-bold text-xl">Rs. {order.total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Shipping & Payment Info */}
            <div className="space-y-6">
              {/* Shipping Address */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Shipping Address
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-900">{order.shippingAddress}</p>
                  {order.trackingNumber && (
                    <div className="mt-4 pt-4 border-t">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">Tracking Number:</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm">{order.trackingNumber}</span>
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
                      {order.estimatedDelivery && (
                        <div className="flex items-center justify-between mt-2">
                          <span className="font-medium">Estimated Delivery:</span>
                          <span className="text-sm">{new Date(order.estimatedDelivery).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Payment Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Payment Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="font-medium">Payment Method:</span>
                      <span>{order.paymentMethod}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium">Payment Status:</span>
                      <Badge className={`${getPaymentStatusColor(order.paymentStatus)} border-0`}>
                        {order.paymentStatus.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium">Total Amount:</span>
                      <span className="font-semibold">Rs. {order.total.toLocaleString()}</span>
                    </div>
                    {order.paymentProof && (
                      <div className="pt-3 border-t">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">Payment Proof:</span>
                          <Button size="sm" variant="outline" className="flex items-center gap-2">
                            <Eye className="h-4 w-4" />
                            View Receipt
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Contact Information */}
          {(order.customerEmail || order.customerPhone) && (
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {order.customerEmail && (
                    <div>
                      <span className="font-medium text-gray-700">Email:</span>
                      <p className="text-gray-900">{order.customerEmail}</p>
                    </div>
                  )}
                  {order.customerPhone && (
                    <div>
                      <span className="font-medium text-gray-700">Phone:</span>
                      <p className="text-gray-900">{order.customerPhone}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="flex gap-4">
            <Button 
              onClick={() => window.print()} 
              variant="outline"
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Download Receipt
            </Button>
            <Button 
              onClick={() => router.push('/products')}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Continue Shopping
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}



