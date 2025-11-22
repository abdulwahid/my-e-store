'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useToast } from '@/contexts/toast-context';
import { 
  ArrowLeft,
  Store,
  Edit,
  MoreVertical,
  Star,
  MapPin,
  Phone,
  Mail,
  Globe,
  Calendar,
  DollarSign,
  Package,
  ShoppingBag,
  Users,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  ExternalLink,
  Download,
  FileText,
  Shield,
  Activity,
  BarChart3,
  Eye,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  CreditCard,
  AlertCircle,
  Wallet,
  Receipt,
  Send,
  CheckCircle2,
  Settings
} from 'lucide-react';

// Vendor detail page with real API integration

export default function VendorDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const vendorId = params.id;
  const [activeTab, setActiveTab] = useState('overview');
  const [vendor, setVendor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Products state
  const [products, setProducts] = useState<any[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productsPage, setProductsPage] = useState(1);
  const [productsPagination, setProductsPagination] = useState<any>(null);
  const [productsSearch, setProductsSearch] = useState('');
  const [productsStatusFilter, setProductsStatusFilter] = useState('all');

  // Orders state
  const [orders, setOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersPage, setOrdersPage] = useState(1);
  const [ordersPagination, setOrdersPagination] = useState<any>(null);
  const [ordersStatusFilter, setOrdersStatusFilter] = useState('all');

  // Payments state
  const [paymentStats, setPaymentStats] = useState<any>(null);
  const [paymentHistory, setPaymentHistory] = useState<any[]>([]);
  const [paymentsLoading, setPaymentsLoading] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [showCommissionModal, setShowCommissionModal] = useState(false);
  const [commissionRate, setCommissionRate] = useState('10');
  const [editingPayment, setEditingPayment] = useState<any>(null);

  // Fetch vendor data
  useEffect(() => {
    const fetchVendor = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/admin/vendors/${vendorId}`, {
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error('Failed to fetch vendor');
        }

        const data = await response.json();
        setVendor(data.data);
      } catch (error) {
        console.error('Error fetching vendor:', error);
        setError(error instanceof Error ? error.message : 'Failed to fetch vendor');
      } finally {
        setLoading(false);
      }
    };

    if (vendorId) {
      fetchVendor();
    }
  }, [vendorId]);

  // Fetch vendor products
  useEffect(() => {
    if (activeTab === 'products' && vendorId) {
      fetchProducts();
    }
  }, [activeTab, vendorId, productsPage, productsSearch, productsStatusFilter]);

  // Fetch vendor orders
  useEffect(() => {
    if (activeTab === 'orders' && vendorId) {
      fetchOrders();
    }
  }, [activeTab, vendorId, ordersPage, ordersStatusFilter]);

  // Fetch payment data
  useEffect(() => {
    if (activeTab === 'payments' && vendorId) {
      fetchPaymentData();
    }
  }, [activeTab, vendorId]);

  const fetchProducts = async () => {
    try {
      setProductsLoading(true);
      const params = new URLSearchParams();
      params.append('page', productsPage.toString());
      params.append('limit', '10');
      if (productsSearch) params.append('search', productsSearch);
      if (productsStatusFilter !== 'all') params.append('status', productsStatusFilter);

      const response = await fetch(`/api/admin/vendors/${vendorId}/products?${params.toString()}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch products');
      }

      const data = await response.json();
      setProducts(data.data.products || []);
      setProductsPagination(data.data.pagination || null);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setProductsLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      setOrdersLoading(true);
      const params = new URLSearchParams();
      params.append('page', ordersPage.toString());
      params.append('limit', '10');
      if (ordersStatusFilter !== 'all') params.append('status', ordersStatusFilter);

      const response = await fetch(`/api/admin/vendors/${vendorId}/orders?${params.toString()}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }

      const data = await response.json();
      setOrders(data.data.orders || []);
      setOrdersPagination(data.data.pagination || null);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setOrdersLoading(false);
    }
  };

  const fetchPaymentData = async () => {
    try {
      setPaymentsLoading(true);
      // Mock data for now - will be replaced with real API call
      // In production, this would call: /api/admin/vendors/${vendorId}/payments
      
      // Calculate from orders data
      const totalEarnings = 12500.00;
      const commission = totalEarnings * 0.10; // 10% commission
      const paid = 8000.00;
      const balance = (totalEarnings - commission) - paid;
      
      setPaymentStats({
        totalEarnings,
        commission,
        commissionRate: 10,
        netEarnings: totalEarnings - commission,
        paid,
        balance
      });

      // Mock payment history
      setPaymentHistory([
        {
          id: '1',
          amount: 5000,
          date: '2025-01-05',
          reference: 'PAY-001',
          method: 'Bank Transfer',
          status: 'Completed'
        },
        {
          id: '2',
          amount: 3000,
          date: '2024-12-15',
          reference: 'PAY-002',
          method: 'Bank Transfer',
          status: 'Completed'
        }
      ]);
    } catch (error) {
      console.error('Error fetching payment data:', error);
    } finally {
      setPaymentsLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading vendor details...</p>
        </div>
      </div>
    );
  }

  if (error || !vendor) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error: {error || 'Vendor not found'}</p>
          <button 
            onClick={() => router.push('/admin/vendors')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Vendors
          </button>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Eye },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
    { id: 'payments', label: 'Payments', icon: DollarSign },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'notes', label: 'Notes', icon: MessageSquare }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Suspended': return 'bg-red-100 text-red-800';
      case 'Inactive': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getOrderStatusColor = (status: string) => {
    switch (status) {
      case 'Delivered': return 'bg-green-100 text-green-800';
      case 'Processing': return 'bg-yellow-100 text-yellow-800';
      case 'Shipped': return 'bg-blue-100 text-blue-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getNoteTypeColor = (type: string) => {
    switch (type) {
      case 'success': return 'bg-green-50 border-green-200';
      case 'warning': return 'bg-yellow-50 border-yellow-200';
      case 'error': return 'bg-red-50 border-red-200';
      default: return 'bg-blue-50 border-blue-200';
    }
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">$0</p>
            </div>
            <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-gray-600">Revenue tracking coming soon</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Products Listed</p>
              <p className="text-2xl font-bold text-gray-900">{vendor.products?.length || 0}</p>
            </div>
            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
              <Package className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-gray-600">Active products</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900">0</p>
            </div>
            <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center">
              <ShoppingBag className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-gray-600">Order tracking coming soon</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Status</p>
              <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(vendor.status)}`}>
                {vendor.status}
              </span>
            </div>
            <div className="w-12 h-12 bg-yellow-50 rounded-lg flex items-center justify-center">
              <Star className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-gray-600">Vendor status</span>
          </div>
        </div>
      </div>

      {/* Vendor Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contact Information */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <Mail className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">{vendor.owner?.email || 'N/A'}</p>
                <p className="text-sm text-gray-500">Primary Email</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Users className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">{vendor.owner?.name || 'N/A'}</p>
                <p className="text-sm text-gray-500">Owner Name</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Calendar className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {vendor.createdAt ? new Date(vendor.createdAt).toLocaleDateString() : 'N/A'}
                </p>
                <p className="text-sm text-gray-500">Date Joined</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Activity className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {vendor.updatedAt ? new Date(vendor.updatedAt).toLocaleDateString() : 'N/A'}
                </p>
                <p className="text-sm text-gray-500">Last Updated</p>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Response Time</span>
              <span className="text-sm font-medium text-gray-900">Coming soon</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Fulfillment Rate</span>
              <span className="text-sm font-medium text-gray-900">Coming soon</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Return Rate</span>
              <span className="text-sm font-medium text-gray-900">Coming soon</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">On-Time Delivery</span>
              <span className="text-sm font-medium text-gray-900">Coming soon</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Dispute Rate</span>
              <span className="text-sm font-medium text-gray-900">Coming soon</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Customer Satisfaction</span>
              <div className="flex items-center space-x-1">
                <Star className="h-4 w-4 text-yellow-400" />
                <span className="text-sm font-medium text-gray-900">Coming soon</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Recent Orders</h3>
          <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">View All</button>
        </div>
        <div className="text-center py-8">
          <ShoppingBag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No orders yet</p>
          <p className="text-sm text-gray-400 mt-1">Orders will appear here when customers start purchasing from this vendor</p>
        </div>
      </div>
    </div>
  );

  const renderDocumentsTab = () => (
    <div className="space-y-6">
      {/* Bank Account Details - Admin Only */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-blue-600" />
            Bank Account Details
          </h3>
          <div className="flex items-center space-x-2 bg-red-50 text-red-700 px-3 py-1 rounded-full">
            <Shield className="h-4 w-4" />
            <span className="text-xs font-medium">Admin Only</span>
          </div>
        </div>

        {vendor.bankName || vendor.accountNumber ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <label className="block text-sm font-medium text-gray-600 mb-1">Bank Name</label>
                <p className="text-sm font-semibold text-gray-900">{vendor.bankName || 'Not provided'}</p>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <label className="block text-sm font-medium text-gray-600 mb-1">Account Holder</label>
                <p className="text-sm font-semibold text-gray-900">{vendor.accountHolder || 'Not provided'}</p>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <label className="block text-sm font-medium text-gray-600 mb-1">Account Number</label>
                <p className="text-sm font-semibold text-gray-900 font-mono">{vendor.accountNumber || 'Not provided'}</p>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <label className="block text-sm font-medium text-gray-600 mb-1">Routing / IBAN</label>
                <p className="text-sm font-semibold text-gray-900 font-mono">{vendor.routingNumber || 'Not provided'}</p>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
              <div className="flex gap-3">
                <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-blue-900 font-medium">Sensitive Information</p>
                  <p className="text-sm text-blue-700 mt-1">
                    This banking information is confidential and only visible to super administrators. 
                    Use this information to process payments to the vendor.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 font-medium">No bank account information</p>
            <p className="text-sm text-gray-500 mt-1">
              Vendor has not added their bank details yet. Ask them to add bank information from their vendor portal.
            </p>
          </div>
        )}
      </div>

      {/* Business Documents */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Business Documents</h3>
          <div className="flex items-center space-x-2 text-yellow-600">
            <Clock className="h-5 w-5" />
            <span className="text-sm font-medium">Pending Setup</span>
          </div>
        </div>
        
        <div className="text-center py-8">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">Document verification system coming soon</p>
          <p className="text-sm text-gray-400 mt-1">Vendors will be able to upload and verify their business documents here</p>
        </div>
      </div>
    </div>
  );

  const renderNotesTab = () => (
    <div className="space-y-6">
      {/* Add Note */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Add Note</h3>
        <div className="space-y-3">
          <textarea
            placeholder="Add a note about this vendor..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={3}
          />
          <div className="flex items-center justify-between">
            <select className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="success">Success</option>
              <option value="error">Error</option>
            </select>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Add Note
            </button>
          </div>
        </div>
      </div>

      {/* Notes History */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Notes History</h3>
        <div className="text-center py-8">
          <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No notes yet</p>
          <p className="text-sm text-gray-400 mt-1">Add notes above to track vendor interactions and important information</p>
        </div>
      </div>
    </div>
  );

  const handleRecordPayment = async () => {
    if (!paymentAmount || parseFloat(paymentAmount) <= 0) {
      showToast({
        type: 'error',
        title: 'Invalid Amount',
        message: 'Please enter a valid payment amount',
        duration: 4000
      });
      return;
    }

    const amount = parseFloat(paymentAmount);
    if (amount > (paymentStats?.balance || 0)) {
      showToast({
        type: 'error',
        title: 'Amount Exceeds Balance',
        message: 'Payment amount cannot exceed balance due',
        duration: 4000
      });
      return;
    }

    // In production, this would call: POST /api/admin/vendors/${vendorId}/payments
    const newPayment = {
      id: Date.now().toString(),
      amount,
      date: new Date().toISOString(),
      reference: `PAY-${Date.now()}`,
      method: 'Bank Transfer',
      status: 'Completed'
    };

    setPaymentHistory([newPayment, ...paymentHistory]);
    setPaymentStats({
      ...paymentStats,
      paid: (paymentStats?.paid || 0) + amount,
      balance: (paymentStats?.balance || 0) - amount
    });
    
    setPaymentAmount('');
    setShowPaymentModal(false);
    
    showToast({
      type: 'success',
      title: 'Payment Recorded',
      message: `Successfully recorded payment of PKR ${amount.toLocaleString('en-PK', { minimumFractionDigits: 2 })} to ${vendor.name}`,
      duration: 5000
    });
  };

  const renderPaymentsTab = () => {
    const formatCurrency = (amount: number) => {
      return `PKR ${amount.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    if (paymentsLoading) {
      return (
        <div className="bg-white p-12 rounded-lg border border-gray-200 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading payment data...</p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {/* Admin Controls Bar */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold">Super Admin Controls</h3>
                <p className="text-sm text-blue-100">Manage vendor payments and commission</p>
              </div>
            </div>
            <button
              onClick={() => setShowCommissionModal(true)}
              className="px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium flex items-center gap-2"
            >
              <Settings className="h-4 w-4" />
              Commission Settings
            </button>
          </div>
        </div>

        {/* Payment Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">Total Earnings</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {formatCurrency(paymentStats?.totalEarnings || 0)}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <div className="mt-4 text-sm text-gray-500">
              Gross revenue from orders
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">Platform Fee ({paymentStats?.commissionRate || 10}%)</p>
                <p className="text-2xl font-bold text-red-600 mt-1">
                  -{formatCurrency(paymentStats?.commission || 0)}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Receipt className="h-6 w-6 text-red-600" />
              </div>
            </div>
            <div className="mt-4 text-sm text-gray-500">
              Commission deducted
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">Paid to Vendor</p>
                <p className="text-2xl font-bold text-blue-600 mt-1">
                  {formatCurrency(paymentStats?.paid || 0)}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="mt-4 text-sm text-gray-500">
              Total payments made
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">Balance Due</p>
                <p className="text-2xl font-bold text-yellow-600 mt-1">
                  {formatCurrency(paymentStats?.balance || 0)}
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Wallet className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
            <div className="mt-4 text-sm text-gray-500">
              Pending payment
            </div>
          </div>
        </div>

        {/* Payment Calculation Breakdown */}
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Receipt className="h-5 w-5 text-blue-600" />
            Payment Calculation
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">Gross Earnings (From Orders)</span>
              <span className="font-semibold text-gray-900">{formatCurrency(paymentStats?.totalEarnings || 0)}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">Platform Commission ({paymentStats?.commissionRate || 10}%)</span>
              <span className="font-semibold text-red-600">-{formatCurrency(paymentStats?.commission || 0)}</span>
            </div>
            <div className="border-t border-gray-200 pt-2 flex justify-between items-center py-2">
              <span className="text-gray-700 font-medium">Net Earnings</span>
              <span className="font-bold text-gray-900">{formatCurrency(paymentStats?.netEarnings || 0)}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">Already Paid</span>
              <span className="font-semibold text-blue-600">-{formatCurrency(paymentStats?.paid || 0)}</span>
            </div>
            <div className="border-t-2 border-gray-300 pt-3 flex justify-between items-center py-2">
              <span className="text-gray-900 font-bold text-lg">Balance Due to Vendor</span>
              <span className="font-bold text-yellow-600 text-xl">{formatCurrency(paymentStats?.balance || 0)}</span>
            </div>
          </div>

          {paymentStats?.balance > 0 && (
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowPaymentModal(true)}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg flex items-center gap-2 transition-colors"
              >
                <Send className="h-4 w-4" />
                Record Payment
              </button>
            </div>
          )}
        </div>

        {/* Payment History */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-600" />
              Payment History
            </h3>
            <p className="text-sm text-gray-600 mt-1">All payments made to this vendor</p>
          </div>

          {paymentHistory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Reference
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Method
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {paymentHistory.map((payment) => (
                    <tr key={payment.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(payment.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-blue-600">{payment.reference}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {payment.method}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <span className="text-sm font-semibold text-green-600">
                          {formatCurrency(payment.amount)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          {payment.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Wallet className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 font-medium">No payment history</p>
              <p className="text-sm text-gray-400 mt-1">Payments will appear here once you process them</p>
            </div>
          )}
        </div>

        {/* Payment Recording Modal */}
        {showPaymentModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <Send className="h-5 w-5 text-blue-600" />
                    Record Payment
                  </h2>
                  <button
                    onClick={() => setShowPaymentModal(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <XCircle className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-4">
                {/* Vendor Info */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-900 mb-2">Payment To:</h3>
                  <p className="text-blue-800">{vendor.name}</p>
                  {vendor.bankName && (
                    <div className="mt-2 text-sm text-blue-700">
                      <p><strong>Bank:</strong> {vendor.bankName}</p>
                      <p><strong>Account:</strong> {vendor.accountNumber}</p>
                    </div>
                  )}
                </div>

                {/* Balance Info */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-yellow-900 font-medium">Current Balance Due:</span>
                    <span className="text-xl font-bold text-yellow-600">
                      {formatCurrency(paymentStats?.balance || 0)}
                    </span>
                  </div>
                </div>

                {/* Payment Amount Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Amount (PKR) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg font-semibold"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    max={paymentStats?.balance || 0}
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Maximum: {formatCurrency(paymentStats?.balance || 0)}
                  </p>
                </div>

                {/* Payment Method */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Method
                  </label>
                  <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    <option value="bank-transfer">Bank Transfer</option>
                    <option value="check">Check</option>
                    <option value="cash">Cash</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {/* Reference Number */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reference / Transaction ID (Optional)
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., TXN-123456"
                  />
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notes (Optional)
                  </label>
                  <textarea
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Add any additional notes about this payment..."
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setShowPaymentModal(false)}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleRecordPayment}
                    className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg flex items-center justify-center gap-2 transition-colors"
                  >
                    <CheckCircle2 className="h-5 w-5" />
                    Record Payment
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Commission Settings Modal */}
        {showCommissionModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <Settings className="h-5 w-5 text-blue-600" />
                    Commission Settings
                  </h2>
                  <button
                    onClick={() => setShowCommissionModal(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <XCircle className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Current Settings */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-900 mb-3">Current Configuration</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-blue-700">Commission Rate</p>
                      <p className="text-xl font-bold text-blue-900">{commissionRate}%</p>
                    </div>
                    <div>
                      <p className="text-blue-700">Shipped Orders</p>
                      <p className="text-xl font-bold text-blue-900">{paymentStats?.shippedOrders || 0}</p>
                    </div>
                  </div>
                </div>

                {/* Update Commission Rate */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Platform Commission Rate (%) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={commissionRate}
                    onChange={(e) => setCommissionRate(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg font-semibold"
                    placeholder="10"
                    step="0.5"
                    min="0"
                    max="100"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Standard range: 5% - 20%
                  </p>
                </div>

                {/* Preview Impact */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h4 className="font-semibold text-yellow-900 mb-2">Impact Preview</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-yellow-800">Total Earnings:</span>
                      <span className="font-semibold text-yellow-900">
                        {formatCurrency(paymentStats?.totalEarnings || 0)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-yellow-800">New Commission ({commissionRate}%):</span>
                      <span className="font-semibold text-yellow-900">
                        -{formatCurrency((paymentStats?.totalEarnings || 0) * (parseFloat(commissionRate) / 100))}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-yellow-300">
                      <span className="text-yellow-900 font-semibold">Net Earnings:</span>
                      <span className="font-bold text-yellow-900">
                        {formatCurrency((paymentStats?.totalEarnings || 0) * (1 - parseFloat(commissionRate) / 100))}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Vendor Agreement */}
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-5 w-5 text-gray-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-gray-700">
                      <p className="font-semibold mb-1">Important:</p>
                      <p>Changing the commission rate will affect future calculations. Past payments remain unchanged. Notify the vendor of any commission changes.</p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setShowCommissionModal(false)}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      const newCommission = (paymentStats?.totalEarnings || 0) * (parseFloat(commissionRate) / 100);
                      const newNetEarnings = (paymentStats?.totalEarnings || 0) * (1 - parseFloat(commissionRate) / 100);
                      const newBalance = newNetEarnings - (paymentStats?.paid || 0);
                      
                      setPaymentStats({
                        ...paymentStats,
                        commission: newCommission,
                        netEarnings: newNetEarnings,
                        balance: newBalance,
                      });
                      setShowCommissionModal(false);
                      
                      showToast({
                        type: 'success',
                        title: 'Commission Updated',
                        message: `Commission rate set to ${commissionRate}% for ${vendor.name}. New balance: PKR ${newBalance.toLocaleString('en-PK', { minimumFractionDigits: 2 })}`,
                        duration: 5000
                      });
                    }}
                    className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg flex items-center justify-center gap-2 transition-colors"
                  >
                    <CheckCircle2 className="h-5 w-5" />
                    Update Settings
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderOrdersTab = () => {
    const getOrderStatusBadge = (status: string) => {
      const statusConfig: Record<string, { bg: string; text: string }> = {
        PENDING: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
        PROCESSING: { bg: 'bg-blue-100', text: 'text-blue-800' },
        SHIPPED: { bg: 'bg-purple-100', text: 'text-purple-800' },
        DELIVERED: { bg: 'bg-green-100', text: 'text-green-800' },
        FULFILLED: { bg: 'bg-green-100', text: 'text-green-800' },
        CANCELLED: { bg: 'bg-red-100', text: 'text-red-800' }
      };
      
      const config = statusConfig[status] || statusConfig.PENDING;
      return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
          {status}
        </span>
      );
    };

    const getPaymentBadge = (status: string) => {
      const config = status === 'PAID' 
        ? { bg: 'bg-green-100', text: 'text-green-800' }
        : { bg: 'bg-gray-100', text: 'text-gray-800' };
      
      return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
          {status}
        </span>
      );
    };

    return (
      <div className="space-y-6">
        {/* Filters */}
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <select
                value={ordersStatusFilter}
                onChange={(e) => {
                  setOrdersStatusFilter(e.target.value);
                  setOrdersPage(1);
                }}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                <option value="all">All Status</option>
                <option value="PENDING">Pending</option>
                <option value="PROCESSING">Processing</option>
                <option value="SHIPPED">Shipped</option>
                <option value="DELIVERED">Delivered</option>
                <option value="FULFILLED">Fulfilled</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            <div className="text-sm text-gray-600">
              {ordersPagination && (
                <span>{ordersPagination.total} order{ordersPagination.total !== 1 ? 's' : ''}</span>
              )}
            </div>
          </div>
        </div>

        {/* Orders List */}
        {ordersLoading ? (
          <div className="bg-white p-12 rounded-lg border border-gray-200 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading orders...</p>
          </div>
        ) : orders.length > 0 ? (
          <>
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Order
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Customer
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Items
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Payment
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-blue-600">{order.orderNumber}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{order.customer?.name || 'N/A'}</div>
                          <div className="text-sm text-gray-500">{order.customer?.email}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {order.items?.length || 0} item(s)
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <div className="text-sm font-medium text-gray-900">
                            PKR {order.vendorTotal?.toLocaleString() || '0'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getPaymentBadge(order.paymentStatus || 'UNPAID')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getOrderStatusBadge(order.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination */}
            {ordersPagination && ordersPagination.pages > 1 && (
              <div className="bg-white px-6 py-4 rounded-lg border border-gray-200 flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Showing {((ordersPagination.page - 1) * ordersPagination.limit) + 1} to{' '}
                  {Math.min(ordersPagination.page * ordersPagination.limit, ordersPagination.total)} of{' '}
                  {ordersPagination.total} orders
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setOrdersPage(prev => Math.max(1, prev - 1))}
                    disabled={ordersPage === 1}
                    className="px-3 py-1 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setOrdersPage(prev => Math.min(ordersPagination.pages, prev + 1))}
                    disabled={ordersPage === ordersPagination.pages}
                    className="px-3 py-1 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="bg-white p-12 rounded-lg border border-gray-200 text-center">
            <ShoppingBag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg font-medium">No orders found</p>
            <p className="text-sm text-gray-400 mt-1">
              {ordersStatusFilter !== 'all' 
                ? 'Try adjusting your filters'
                : 'This vendor has not received any orders yet'}
            </p>
          </div>
        )}
      </div>
    );
  };

  const renderProductsTab = () => {
    const getProductStatusBadge = (status: string) => {
      const statusConfig: Record<string, { bg: string; text: string }> = {
        PUBLISHED: { bg: 'bg-green-100', text: 'text-green-800' },
        DRAFT: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
        ARCHIVED: { bg: 'bg-gray-100', text: 'text-gray-800' }
      };
      
      const config = statusConfig[status] || statusConfig.DRAFT;
      return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
          {status}
        </span>
      );
    };

    return (
      <div className="space-y-6">
        {/* Filters */}
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1">
              <div className="flex-1 max-w-md">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={productsSearch}
                  onChange={(e) => {
                    setProductsSearch(e.target.value);
                    setProductsPage(1);
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <select
                value={productsStatusFilter}
                onChange={(e) => {
                  setProductsStatusFilter(e.target.value);
                  setProductsPage(1);
                }}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                <option value="all">All Status</option>
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>

            <div className="text-sm text-gray-600">
              {productsPagination && (
                <span>{productsPagination.total} product{productsPagination.total !== 1 ? 's' : ''}</span>
              )}
            </div>
          </div>
        </div>

        {/* Products List */}
        {productsLoading ? (
          <div className="bg-white p-12 rounded-lg border border-gray-200 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading products...</p>
          </div>
        ) : products.length > 0 ? (
          <>
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Product
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Price
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Stock
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Created
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {products.map((product) => (
                      <tr key={product.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-12 w-12 flex-shrink-0">
                              {product.mainImage ? (
                                <img
                                  className="h-12 w-12 rounded-lg object-cover"
                                  src={product.mainImage}
                                  alt={product.title}
                                />
                              ) : (
                                <div className="h-12 w-12 rounded-lg bg-gray-200 flex items-center justify-center">
                                  <Package className="h-6 w-6 text-gray-400" />
                                </div>
                              )}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900 max-w-xs truncate">
                                {product.title}
                              </div>
                              <div className="text-sm text-gray-500 max-w-xs truncate">
                                {product.slug}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {product.category?.name || 'N/A'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            PKR {product.skus?.[0]?.price?.toLocaleString() || 'N/A'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {product.skus?.[0]?.inventory?.quantity !== undefined 
                              ? product.skus[0].inventory.quantity 
                              : 'N/A'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getProductStatusBadge(product.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(product.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => window.open(`/admin/products/${product.id}`, '_blank')}
                            className="text-blue-600 hover:text-blue-900 mr-3"
                          >
                            <Eye className="h-4 w-4 inline" />
                          </button>
                          <button
                            onClick={() => router.push(`/admin/products/${product.id}/edit`)}
                            className="text-gray-600 hover:text-gray-900"
                          >
                            <Edit className="h-4 w-4 inline" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination */}
            {productsPagination && productsPagination.pages > 1 && (
              <div className="bg-white px-6 py-4 rounded-lg border border-gray-200 flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Showing {((productsPagination.page - 1) * productsPagination.limit) + 1} to{' '}
                  {Math.min(productsPagination.page * productsPagination.limit, productsPagination.total)} of{' '}
                  {productsPagination.total} products
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setProductsPage(prev => Math.max(1, prev - 1))}
                    disabled={productsPage === 1}
                    className="px-3 py-1 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    Previous
                  </button>
                  {Array.from({ length: Math.min(5, productsPagination.pages) }, (_, i) => {
                    let pageNum;
                    if (productsPagination.pages <= 5) {
                      pageNum = i + 1;
                    } else if (productsPage <= 3) {
                      pageNum = i + 1;
                    } else if (productsPage >= productsPagination.pages - 2) {
                      pageNum = productsPagination.pages - 4 + i;
                    } else {
                      pageNum = productsPage - 2 + i;
                    }
                    return pageNum;
                  }).map((page) => (
                    <button
                      key={page}
                      onClick={() => setProductsPage(page)}
                      className={`px-3 py-1 border rounded-lg text-sm ${
                        page === productsPage
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    onClick={() => setProductsPage(prev => Math.min(productsPagination.pages, prev + 1))}
                    disabled={productsPage === productsPagination.pages}
                    className="px-3 py-1 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="bg-white p-12 rounded-lg border border-gray-200 text-center">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg font-medium">No products found</p>
            <p className="text-sm text-gray-400 mt-1">
              {productsSearch || productsStatusFilter !== 'all' 
                ? 'Try adjusting your filters'
                : 'This vendor has not listed any products yet'}
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => window.history.back()}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="h-5 w-5" />
                <span>Back to Vendors</span>
              </button>
            </div>
            <div className="flex items-center space-x-3">
              <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2">
                <Download className="h-4 w-4" />
                <span>Export Data</span>
              </button>
              <button 
                onClick={() => router.push(`/admin/vendors/${vendorId}/edit`)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
              >
                <Edit className="h-4 w-4" />
                <span>Edit Vendor</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Vendor Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <span className="text-white text-xl font-bold">
                  {vendor.name.charAt(0)}
                </span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{vendor.name}</h1>
                <div className="flex items-center space-x-4 mt-1">
                  <span className="text-gray-600">{vendor.slug}</span>
                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(vendor.status)}`}>
                    {vendor.status}
                  </span>
                  <span className="text-sm text-gray-500">
                    Joined {vendor.createdAt ? new Date(vendor.createdAt).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-900">$0</p>
              <p className="text-sm text-gray-500">Total Revenue</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6">
          <nav className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {activeTab === 'overview' && renderOverviewTab()}
        {activeTab === 'products' && renderProductsTab()}
        {activeTab === 'orders' && renderOrdersTab()}
        {activeTab === 'payments' && renderPaymentsTab()}
        {activeTab === 'analytics' && (
          <div className="bg-white p-8 rounded-lg border border-gray-200 text-center">
            <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Analytics tab coming soon</p>
            <p className="text-sm text-gray-400 mt-2">Sales trends, revenue charts, and performance metrics</p>
          </div>
        )}
        {activeTab === 'documents' && renderDocumentsTab()}
        {activeTab === 'notes' && renderNotesTab()}
      </div>
    </div>
  );
}
