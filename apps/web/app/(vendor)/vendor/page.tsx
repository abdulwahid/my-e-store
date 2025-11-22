'use client';

import { useState, useEffect } from 'react';
import { 
  Store, 
  Package, 
  ShoppingBag, 
  TrendingUp, 
  TrendingDown,
  DollarSign,
  Users,
  BarChart3,
  Star,
  Eye,
  Plus,
  ArrowUpRight,
  Clock,
  Target,
  Award,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Loader2
} from 'lucide-react';
import { vendorApiClient, type VendorStats, type Product, type Order } from '@/lib/vendor-api-client';
import { useVendorAuth } from '@/contexts/vendor-auth-context';

const quickActions = [
  {
    title: 'Add New Product',
    description: 'List a new product in your store',
    icon: Plus,
    color: 'blue',
    href: '/vendor/products/form'
  },
  {
    title: 'View Analytics',
    description: 'Check your store performance',
    icon: BarChart3,
    color: 'purple',
    href: '/vendor/analytics'
  },
  {
    title: 'Manage Orders',
    description: 'Process pending orders',
    icon: ShoppingBag,
    color: 'green',
    href: '/vendor/orders'
  },
  {
    title: 'Manage Products',
    description: 'View and edit your products',
    icon: Package,
    color: 'orange',
    href: '/vendor/products'
  }
];

export default function VendorDashboard() {
  const [selectedPeriod, setSelectedPeriod] = useState('30d');
  const [stats, setStats] = useState<VendorStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [topProducts, setTopProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const { isAuthenticated, user } = useVendorAuth();

  useEffect(() => {
    if (isAuthenticated) {
      loadDashboardData();
    }
  }, [isAuthenticated]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load dashboard stats
      const dashboardStats = await vendorApiClient.getDashboardStats();
      setStats(dashboardStats);

      // Load recent orders
      const ordersResponse = await vendorApiClient.getOrders({ 
        limit: 5, 
        page: 1 
      });
      setRecentOrders(ordersResponse.data || []);

      // Load top products
      const productsResponse = await vendorApiClient.getProducts({ 
        limit: 5, 
        page: 1,
        status: 'PUBLISHED'
      });
      setTopProducts(productsResponse.data || []);

    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'FULFILLED': return 'bg-green-100 text-green-800';
      case 'PAID': return 'bg-blue-100 text-blue-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      case 'REFUNDED': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (amount: number | undefined | null | string): string => {
    if (amount === undefined || amount === null || amount === '') {
      return 'Price not set';
    }
    const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(numericAmount) || !isFinite(numericAmount)) {
      return 'Price not set';
    }
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
    }).format(numericAmount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          <span className="text-gray-600">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Dashboard</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={loadDashboardData}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Generate vendor stats display data
  const vendorStats = stats ? [
    {
      title: 'Total Revenue',
      value: formatCurrency(stats.revenue.total),
      change: `${stats.revenue.growth > 0 ? '+' : ''}${stats.revenue.growth.toFixed(1)}%`,
      trend: stats.revenue.growth >= 0 ? 'up' : 'down',
      icon: DollarSign,
      color: 'green',
      description: 'vs last month'
    },
    {
      title: 'Total Orders',
      value: stats.orders.total.toString(),
      change: `${stats.orders.growth > 0 ? '+' : ''}${stats.orders.growth.toFixed(1)}%`,
      trend: stats.orders.growth >= 0 ? 'up' : 'down',
      icon: ShoppingBag,
      color: 'blue',
      description: 'vs last month'
    },
    {
      title: 'Active Products',
      value: stats.products.published.toString(),
      change: `${stats.products.total - stats.products.published} draft`,
      trend: 'up',
      icon: Package,
      color: 'purple',
      description: 'published'
    },
    {
      title: 'Commission Rate',
      value: `${stats.performance.commissionRate}%`,
      change: formatCurrency(stats.revenue.averageOrderValue),
      trend: 'up',
      icon: Target,
      color: 'indigo',
      description: 'avg order value'
    }
  ] : [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-4 sm:px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                {user?.vendor?.name || 'Store'} Dashboard
              </h1>
              <p className="text-sm sm:text-base text-gray-600">Welcome back! Here's how your store is performing.</p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
              </select>
              <button 
                onClick={() => window.location.href = '/vendor/products/form'}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center space-x-2 text-sm font-medium"
              >
                <Plus className="h-4 w-4" />
                <span>Add Product</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-4 sm:p-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {vendorStats.map((stat, index) => (
            <div key={index} className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 bg-${stat.color}-50 rounded-lg flex items-center justify-center`}>
                  <stat.icon className={`h-6 w-6 text-${stat.color}-600`} />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                {stat.trend === 'up' ? (
                  <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                )}
                <span className={`font-medium ${stat.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                  {stat.change}
                </span>
                <span className="text-gray-500 ml-1">{stat.description}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8 mb-8">
          {/* Recent Orders */}
          <div className="xl:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-4 sm:p-6 border-b border-gray-200">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <h3 className="text-lg font-semibold text-gray-900">Recent Orders</h3>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center space-x-1 self-start sm:self-auto">
                  <span>View All</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="p-4 sm:p-6">
              <div className="space-y-4">
                {recentOrders.map((order) => (
                  <div key={order.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 sm:p-4 hover:bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3 sm:space-x-4">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-sm font-bold">
                          {order.customer?.name?.charAt(0) || 'U'}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-gray-900 truncate">{order.orderNumber}</p>
                        <p className="text-sm text-gray-500 truncate">
                          {order.customer?.name || 'Unknown'} • {order.items?.length || 0} items
                        </p>
                      </div>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 sm:gap-1 sm:text-right">
                      <p className="font-medium text-gray-900 text-sm sm:text-base">
                        {formatCurrency(order.vendorTotal || order.total)}
                      </p>
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Top Products */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-4 sm:p-6 border-b border-gray-200">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <h3 className="text-lg font-semibold text-gray-900">Top Products</h3>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium self-start sm:self-auto">
                  View All
                </button>
              </div>
            </div>
            <div className="p-4 sm:p-6">
              <div className="space-y-3 sm:space-y-4">
                {topProducts.map((product, index) => (
                  <div key={product.id} className="flex items-center space-x-3">
                    <span className="text-sm font-medium text-gray-500 w-6 flex-shrink-0">#{index + 1}</span>
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                      {product.mainImage ? (
                        <img 
                          src={product.mainImage} 
                          alt={product.title}
                          className="w-full h-full rounded-lg object-cover"
                        />
                      ) : (
                        <Package className="h-4 w-4 text-gray-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{product.title}</p>
                      <p className="text-xs sm:text-sm text-gray-500">
                        {product.status === 'PUBLISHED' ? 'Published' : product.status}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs sm:text-sm font-medium text-gray-900">
                        {product.category?.name || 'Uncategorized'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatDate(product.updatedAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6 sm:mb-8">
          <div className="p-4 sm:p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
          </div>
          <div className="p-4 sm:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {quickActions.map((action, index) => (
                <button
                  key={index}
                  onClick={() => window.location.href = action.href}
                  className="flex items-start space-x-3 sm:space-x-4 p-3 sm:p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors text-left"
                >
                  <div className={`w-8 h-8 sm:w-10 sm:h-10 bg-${action.color}-50 rounded-lg flex items-center justify-center flex-shrink-0`}>
                    <action.icon className={`h-4 w-4 sm:h-5 sm:w-5 text-${action.color}-600`} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-medium text-gray-900 mb-1 text-sm sm:text-base">{action.title}</h4>
                    <p className="text-xs sm:text-sm text-gray-500">{action.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Store Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Performance Metrics */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-4 sm:p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Store Performance</h3>
            </div>
            <div className="p-4 sm:p-6">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Target className="h-5 w-5 text-blue-600" />
                    <span className="text-sm font-medium text-gray-700">Commission Rate</span>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-gray-900">
                      {stats?.performance?.commissionRate || 0}%
                    </span>
                    <div className="flex items-center text-sm text-blue-600">
                      <Target className="h-3 w-3 mr-1" />
                      Fixed rate
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <DollarSign className="h-5 w-5 text-purple-600" />
                    <span className="text-sm font-medium text-gray-700">Average Order Value</span>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-gray-900">
                      {stats?.revenue?.averageOrderValue ? formatCurrency(stats.revenue.averageOrderValue) : 'PKR 0'}
                    </span>
                    <div className="flex items-center text-sm text-green-600">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      This month
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Package className="h-5 w-5 text-green-600" />
                    <span className="text-sm font-medium text-gray-700">Total Products</span>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-gray-900">
                      {stats?.products?.total || 0}
                    </span>
                    <div className="flex items-center text-sm text-gray-600">
                      <Package className="h-3 w-3 mr-1" />
                      {stats?.products?.published || 0} published
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Store Status */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-4 sm:p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Store Status</h3>
            </div>
            <div className="p-4 sm:p-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="text-sm font-medium text-green-900">
                      Store {user?.vendor?.status === 'ACTIVE' ? 'Active' : 'Inactive'}
                    </p>
                    <p className="text-sm text-green-600">
                      {user?.vendor?.status === 'ACTIVE' 
                        ? 'Your store is live and accepting orders' 
                        : 'Your store is currently inactive'
                      }
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                  <Clock className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="text-sm font-medium text-blue-900">
                      {stats?.orders?.thisMonth || 0} Orders This Month
                    </p>
                    <p className="text-sm text-blue-600">
                      {stats?.orders?.growth && stats.orders.growth > 0 
                        ? `+${stats.orders.growth.toFixed(1)}% growth` 
                        : 'This month\'s orders'
                      }
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
                  <Package className="h-5 w-5 text-purple-600" />
                  <div>
                    <p className="text-sm font-medium text-purple-900">
                      {stats?.products?.draft || 0} Draft Products
                    </p>
                    <p className="text-sm text-purple-600">
                      Products waiting to be published
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}