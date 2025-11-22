'use client';

import { useState, useEffect } from 'react';
import { 
  ArrowLeft,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  ShoppingBag,
  DollarSign,
  Package,
  Calendar,
  Download,
  Filter,
  RefreshCw,
  Eye,
  Target,
  Activity,
  Globe,
  Smartphone,
  Monitor,
  Star,
  Clock,
  Percent,
  ArrowUpRight,
  ArrowDownRight,
  ChevronDown,
  PieChart,
  LineChart
} from 'lucide-react';

// Chart data interfaces
interface AnalyticsMetric {
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down';
  icon: any;
  color: string;
  description: string;
}

interface TimeSeriesData {
  date: string;
  revenue: number;
  orders: number;
  visitors: number;
  conversions: number;
}

interface TopProduct {
  id: number;
  name: string;
  category: string;
  revenue: number;
  units: number;
  growth: number;
  image: string;
}

interface TrafficSource {
  source: string;
  visitors: number;
  percentage: number;
  conversions: number;
  revenue: number;
  color: string;
}

interface CustomerSegment {
  segment: string;
  count: number;
  percentage: number;
  averageValue: number;
  color: string;
}

// Mock data
const timeSeriesData: TimeSeriesData[] = [
  { date: '2024-01-01', revenue: 45000, orders: 120, visitors: 2340, conversions: 156 },
  { date: '2024-01-02', revenue: 52000, orders: 145, visitors: 2890, conversions: 189 },
  { date: '2024-01-03', revenue: 48000, orders: 132, visitors: 2567, conversions: 167 },
  { date: '2024-01-04', revenue: 61000, orders: 167, visitors: 3120, conversions: 201 },
  { date: '2024-01-05', revenue: 58000, orders: 154, visitors: 2945, conversions: 189 },
  { date: '2024-01-06', revenue: 67000, orders: 178, visitors: 3456, conversions: 234 },
  { date: '2024-01-07', revenue: 72000, orders: 189, visitors: 3678, conversions: 256 }
];

const topProducts: TopProduct[] = [
  {
    id: 1,
    name: 'Wireless Bluetooth Headphones',
    category: 'Electronics',
    revenue: 89000,
    units: 234,
    growth: 18.5,
    image: '/api/placeholder/60/60'
  },
  {
    id: 2,
    name: 'Summer Casual Dress',
    category: 'Fashion',
    revenue: 67000,
    units: 189,
    growth: 12.3,
    image: '/api/placeholder/60/60'
  },
  {
    id: 3,
    name: 'Fitness Resistance Bands',
    category: 'Sports',
    revenue: 54000,
    units: 156,
    growth: 25.7,
    image: '/api/placeholder/60/60'
  },
  {
    id: 4,
    name: 'Ceramic Vase Set',
    category: 'Home',
    revenue: 43000,
    units: 123,
    growth: 8.9,
    image: '/api/placeholder/60/60'
  },
  {
    id: 5,
    name: 'Smartphone Case',
    category: 'Electronics',
    revenue: 38000,
    units: 298,
    growth: -2.1,
    image: '/api/placeholder/60/60'
  }
];

const trafficSources: TrafficSource[] = [
  { source: 'Organic Search', visitors: 12450, percentage: 42, conversions: 1245, revenue: 234500, color: 'bg-blue-500' },
  { source: 'Direct', visitors: 8900, percentage: 30, conversions: 890, revenue: 167800, color: 'bg-green-500' },
  { source: 'Social Media', visitors: 4560, percentage: 15, conversions: 456, revenue: 89200, color: 'bg-purple-500' },
  { source: 'Email Campaign', visitors: 2340, percentage: 8, conversions: 234, revenue: 56700, color: 'bg-yellow-500' },
  { source: 'Paid Ads', visitors: 1480, percentage: 5, conversions: 148, revenue: 34200, color: 'bg-red-500' }
];

const customerSegments: CustomerSegment[] = [
  { segment: 'New Customers', count: 1245, percentage: 45, averageValue: 2340, color: 'bg-blue-500' },
  { segment: 'Returning Customers', count: 890, percentage: 32, averageValue: 4560, color: 'bg-green-500' },
  { segment: 'VIP Customers', count: 234, percentage: 8, averageValue: 12300, color: 'bg-purple-500' },
  { segment: 'Inactive Customers', count: 456, percentage: 15, averageValue: 890, color: 'bg-gray-500' }
];

// Key metrics
const analyticsMetrics: AnalyticsMetric[] = [
  {
    title: 'Total Revenue',
    value: 'PKR 1,247,500',
    change: '+18.2%',
    trend: 'up',
    icon: DollarSign,
    color: 'green',
    description: 'vs last month'
  },
  {
    title: 'Total Orders',
    value: '2,847',
    change: '+12.4%',
    trend: 'up',
    icon: ShoppingBag,
    color: 'blue',
    description: 'vs last month'
  },
  {
    title: 'Website Visitors',
    value: '45,892',
    change: '+8.7%',
    trend: 'up',
    icon: Users,
    color: 'purple',
    description: 'vs last month'
  },
  {
    title: 'Conversion Rate',
    value: '3.2%',
    change: '-0.3%',
    trend: 'down',
    icon: Target,
    color: 'red',
    description: 'vs last month'
  },
  {
    title: 'Average Order Value',
    value: 'PKR 4,380',
    change: '+5.2%',
    trend: 'up',
    icon: TrendingUp,
    color: 'indigo',
    description: 'vs last month'
  },
  {
    title: 'Customer Satisfaction',
    value: '4.8/5',
    change: '+0.2',
    trend: 'up',
    icon: Star,
    color: 'yellow',
    description: 'average rating'
  }
];

export default function AnalyticsPage() {
  const [selectedPeriod, setSelectedPeriod] = useState('30d');
  const [selectedMetric, setSelectedMetric] = useState('revenue');
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState<any>(null);

  useEffect(() => {
    fetchAnalyticsData();
  }, [selectedPeriod]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      
      const response = await fetch(`/api/admin/analytics/overview?period=${selectedPeriod}`, {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        setAnalyticsData(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number | undefined | null | string): string => {
    if (amount === undefined || amount === null || amount === '') {
      return 'PKR 0';
    }
    const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(numericAmount) || !isFinite(numericAmount)) {
      return 'PKR 0';
    }
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
    }).format(numericAmount);
  };

  // Create metrics from real data
  const liveAnalyticsMetrics: AnalyticsMetric[] = analyticsData ? [
    {
      title: 'Total Revenue',
      value: formatCurrency(analyticsData.totalRevenue || 0),
      change: analyticsData.revenueChange ? `${analyticsData.revenueChange > 0 ? '+' : ''}${analyticsData.revenueChange.toFixed(1)}%` : '0%',
      trend: (analyticsData.revenueChange || 0) >= 0 ? 'up' : 'down',
      icon: DollarSign,
      color: 'green',
      description: 'vs last period'
    },
    {
      title: 'Total Orders',
      value: (analyticsData.totalOrders || 0).toLocaleString(),
      change: analyticsData.ordersChange ? `${analyticsData.ordersChange > 0 ? '+' : ''}${analyticsData.ordersChange.toFixed(1)}%` : '0%',
      trend: (analyticsData.ordersChange || 0) >= 0 ? 'up' : 'down',
      icon: ShoppingBag,
      color: 'blue',
      description: 'vs last period'
    },
    {
      title: 'Active Customers',
      value: (analyticsData.activeCustomers || 0).toLocaleString(),
      change: analyticsData.customersChange ? `${analyticsData.customersChange > 0 ? '+' : ''}${analyticsData.customersChange.toFixed(1)}%` : '0%',
      trend: (analyticsData.customersChange || 0) >= 0 ? 'up' : 'down',
      icon: Users,
      color: 'purple',
      description: 'vs last period'
    },
    {
      title: 'Conversion Rate',
      value: analyticsData.conversionRate ? `${analyticsData.conversionRate.toFixed(1)}%` : '0%',
      change: '0%',
      trend: 'up',
      icon: Target,
      color: 'red',
      description: 'vs last period'
    },
    {
      title: 'Average Order Value',
      value: formatCurrency(analyticsData.averageOrderValue || 0),
      change: analyticsData.aovChange ? `${analyticsData.aovChange > 0 ? '+' : ''}${analyticsData.aovChange.toFixed(1)}%` : '0%',
      trend: (analyticsData.aovChange || 0) >= 0 ? 'up' : 'down',
      icon: TrendingUp,
      color: 'indigo',
      description: 'vs last period'
    },
    {
      title: 'Total Products',
      value: (analyticsData.totalProducts || 0).toLocaleString(),
      change: '0%',
      trend: 'up',
      icon: Package,
      color: 'yellow',
      description: 'active products'
    }
  ] : analyticsMetrics;

  const periods = [
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 90 days' },
    { value: 'ytd', label: 'Year to date' },
    { value: 'custom', label: 'Custom range' }
  ];

  const metrics = [
    { value: 'revenue', label: 'Revenue', color: 'blue' },
    { value: 'orders', label: 'Orders', color: 'green' },
    { value: 'visitors', label: 'Visitors', color: 'purple' },
    { value: 'conversions', label: 'Conversions', color: 'yellow' }
  ];

  const getMaxValue = (data: TimeSeriesData[], key: keyof TimeSeriesData) => {
    return Math.max(...data.map(item => item[key] as number));
  };

  const renderChart = () => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Performance Trends</h3>
        <div className="flex items-center space-x-2">
          {metrics.map((metric) => (
            <button
              key={metric.value}
              onClick={() => setSelectedMetric(metric.value)}
              className={`px-3 py-1 text-sm rounded-full transition-colors ${
                selectedMetric === metric.value
                  ? `bg-${metric.color}-100 text-${metric.color}-800`
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {metric.label}
            </button>
          ))}
        </div>
      </div>
      
      <div className="h-80 flex items-end space-x-2">
        {timeSeriesData.map((item, index) => {
          const value = item[selectedMetric as keyof TimeSeriesData] as number;
          const maxValue = getMaxValue(timeSeriesData, selectedMetric as keyof TimeSeriesData);
          const height = (value / maxValue) * 100;
          
          return (
            <div key={index} className="flex-1 flex flex-col items-center">
              <div className="w-full bg-gray-100 rounded-lg overflow-hidden relative" style={{ height: '240px' }}>
                <div 
                  className="bg-blue-500 rounded-lg transition-all duration-500 absolute bottom-0 w-full flex items-start justify-center pt-2"
                  style={{ height: `${height}%` }}
                >
                  <span className="text-xs font-medium text-white">
                    {selectedMetric === 'revenue' 
                      ? `${(value / 1000).toFixed(0)}k`
                      : selectedMetric === 'visitors'
                      ? `${(value / 1000).toFixed(1)}k`
                      : value
                    }
                  </span>
                </div>
              </div>
              <span className="text-sm text-gray-600 mt-2">
                {new Date(item.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );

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
                <span>Back to Dashboard</span>
              </button>
            </div>
            <div className="flex items-center space-x-3">
              <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2">
                <RefreshCw className="h-4 w-4" />
                <span>Refresh</span>
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
                <Download className="h-4 w-4" />
                <span>Export Report</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <BarChart3 className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
              <p className="text-gray-600">Comprehensive business performance and insights</p>
            </div>
          </div>
        </div>

        {/* Period Selector */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
          <div className="p-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">Time Period:</span>
                <select
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {periods.map(period => (
                    <option key={period.value} value={period.value}>{period.label}</option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2"
              >
                <Filter className="h-4 w-4" />
                <span>Advanced Filters</span>
                <ChevronDown className={`h-4 w-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                      <option value="">All Categories</option>
                      <option value="electronics">Electronics</option>
                      <option value="fashion">Fashion</option>
                      <option value="home">Home & Kitchen</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Vendor</label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                      <option value="">All Vendors</option>
                      <option value="technova">TechNova Electronics</option>
                      <option value="luxe">Luxe Fashion House</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Device</label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                      <option value="">All Devices</option>
                      <option value="desktop">Desktop</option>
                      <option value="mobile">Mobile</option>
                      <option value="tablet">Tablet</option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <button className="w-full px-4 py-2 text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50">
                      Clear Filters
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {loading ? (
            // Loading skeleton
            Array(6).fill(0).map((_, index) => (
              <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 animate-pulse">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                    <div className="h-8 bg-gray-200 rounded w-32"></div>
                  </div>
                  <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
                </div>
              </div>
            ))
          ) : (
            liveAnalyticsMetrics.map((metric, index) => (
            <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{metric.value}</p>
                </div>
                <div className={`w-12 h-12 bg-${metric.color}-50 rounded-lg flex items-center justify-center`}>
                  <metric.icon className={`h-6 w-6 text-${metric.color}-600`} />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                {metric.trend === 'up' ? (
                  <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                )}
                <span className={`font-medium ${metric.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                  {metric.change}
                </span>
                <span className="text-gray-500 ml-1">{metric.description}</span>
              </div>
            </div>
          ))
          )}
        </div>

        {/* Chart */}
        {renderChart()}

        {/* Secondary Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          {/* Top Products */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Top Performing Products</h3>
            <div className="space-y-4">
              {topProducts.map((product, index) => (
                <div key={product.id} className="flex items-center space-x-4 p-4 hover:bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3 flex-1">
                    <span className="text-sm font-medium text-gray-500 w-6">#{index + 1}</span>
                    <img 
                      src={product.image} 
                      alt={product.name}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div>
                      <div className="text-sm font-medium text-gray-900">{product.name}</div>
                      <div className="text-sm text-gray-500">{product.category}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">PKR {(product.revenue / 1000).toFixed(0)}k</div>
                    <div className="text-sm text-gray-500">{product.units} units</div>
                    <div className={`text-sm font-medium ${product.growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {product.growth >= 0 ? '+' : ''}{product.growth.toFixed(1)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Traffic Sources */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Traffic Sources</h3>
            <div className="space-y-4">
              {trafficSources.map((source, index) => (
                <div key={index} className="flex items-center space-x-4">
                  <div className={`w-4 h-4 rounded ${source.color}`} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-900">{source.source}</span>
                      <span className="text-sm text-gray-600">{source.percentage}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${source.color}`}
                        style={{ width: `${source.percentage}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">{source.visitors.toLocaleString()}</div>
                    <div className="text-sm text-gray-500">{source.conversions} conv.</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Customer Segments */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Customer Segments</h3>
            <div className="space-y-4">
              {customerSegments.map((segment, index) => (
                <div key={index} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-4 h-4 rounded ${segment.color}`} />
                    <div>
                      <div className="text-sm font-medium text-gray-900">{segment.segment}</div>
                      <div className="text-sm text-gray-500">{segment.count.toLocaleString()} customers</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">{segment.percentage}%</div>
                    <div className="text-sm text-gray-500">Avg: PKR {segment.averageValue.toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Real-time Stats */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Real-time Activity</h3>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-sm font-medium text-gray-900">Active Users</span>
                </div>
                <span className="text-lg font-bold text-gray-900">1,247</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Clock className="h-4 w-4 text-blue-500" />
                  <span className="text-sm font-medium text-gray-900">Avg. Session Duration</span>
                </div>
                <span className="text-lg font-bold text-gray-900">4m 32s</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Eye className="h-4 w-4 text-purple-500" />
                  <span className="text-sm font-medium text-gray-900">Page Views</span>
                </div>
                <span className="text-lg font-bold text-gray-900">8,943</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Target className="h-4 w-4 text-yellow-500" />
                  <span className="text-sm font-medium text-gray-900">Bounce Rate</span>
                </div>
                <span className="text-lg font-bold text-gray-900">32.1%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Device & Location Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Device Usage</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Smartphone className="h-5 w-5 text-blue-600" />
                  <span className="text-sm font-medium text-gray-900">Mobile</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-gray-900">67%</div>
                  <div className="text-sm text-gray-500">30,847 users</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Monitor className="h-5 w-5 text-purple-600" />
                  <span className="text-sm font-medium text-gray-900">Desktop</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-gray-900">28%</div>
                  <div className="text-sm text-gray-500">12,890 users</div>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Globe className="h-5 w-5 text-green-600" />
                  <span className="text-sm font-medium text-gray-900">Tablet</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-gray-900">5%</div>
                  <div className="text-sm text-gray-500">2,304 users</div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Top Locations</h3>
            <div className="space-y-4">
              {[
                { city: 'Karachi', users: 12450, percentage: 35 },
                { city: 'Lahore', users: 8900, percentage: 25 },
                { city: 'Islamabad', users: 4560, percentage: 13 },
                { city: 'Faisalabad', users: 3240, percentage: 9 },
                { city: 'Rawalpindi', users: 2890, percentage: 8 }
              ].map((location, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-medium text-gray-500">#{index + 1}</span>
                    <span className="text-sm font-medium text-gray-900">{location.city}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">{location.users.toLocaleString()}</div>
                    <div className="text-sm text-gray-500">{location.percentage}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
