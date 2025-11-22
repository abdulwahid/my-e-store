'use client';

import { useState, useEffect } from 'react';
import { useToast } from '@/contexts/toast-context';
import { 
  DollarSign,
  Search,
  Download,
  RefreshCw,
  Loader2,
  TrendingUp,
  Calendar,
  User,
  Building,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  FileDown,
  BarChart3,
  Percent,
  Wallet,
  Users,
  ChevronDown,
  ExternalLink
} from 'lucide-react';

interface CommissionSummary {
  totalPlatformEarnings: number;
  totalCommissionCollected: number;
  totalVendorPayouts: number;
  totalOrders: number;
  averageCommissionRate: number;
  activeVendors: number;
}

interface CommissionRecord {
  id: string;
  orderNumber: string;
  vendorId: string;
  vendorName: string;
  vendorSlug: string;
  status: string;
  paymentStatus: string;
  createdAt: string;
  items: any[];
  orderTotal: number;
  commissionAmount: number;
  vendorPayout: number;
  commissionRate: number;
}

interface VendorBreakdown {
  vendorId: string;
  vendorName: string;
  vendorSlug: string;
  commissionRate: number;
  totalSales: number;
  commissionCollected: number;
  vendorPayout: number;
  orderCount: number;
}

export default function AdminCommissionPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'records' | 'breakdown'>('records');
  
  // Summary data
  const [summary, setSummary] = useState<CommissionSummary | null>(null);
  const [period, setPeriod] = useState('30d');
  
  // Records data
  const [records, setRecords] = useState<CommissionRecord[]>([]);
  const [recordsPage, setRecordsPage] = useState(1);
  const [recordsPagination, setRecordsPagination] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Breakdown data
  const [breakdown, setBreakdown] = useState<VendorBreakdown[]>([]);

  useEffect(() => {
    fetchCommissionData();
  }, [period, recordsPage, searchTerm, statusFilter]);

  const fetchCommissionData = async () => {
    try {
      const isRefresh = !loading;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      // Fetch summary stats
      const statsResponse = await fetch(
        `/api/admin/commission/stats?period=${period}`,
        { credentials: 'include' }
      );

      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setSummary(statsData.data?.summary || statsData.summary);
      }

      // Fetch records or breakdown based on active tab
      if (activeTab === 'records') {
        const recordsResponse = await fetch(
          `/api/admin/commission/records?page=${recordsPage}&limit=20&search=${searchTerm}&status=${statusFilter}`,
          { credentials: 'include' }
        );

        if (recordsResponse.ok) {
          const recordsData = await recordsResponse.json();
          setRecords(recordsData.data?.records || recordsData.records || []);
          setRecordsPagination(recordsData.data?.pagination || recordsData.pagination);
        }
      } else {
        const breakdownResponse = await fetch(
          `/api/admin/commission/breakdown?period=${period}`,
          { credentials: 'include' }
        );

        if (breakdownResponse.ok) {
          const breakdownData = await breakdownResponse.json();
          setBreakdown(breakdownData.data?.breakdown || breakdownData.breakdown || []);
        }
      }
    } catch (error) {
      console.error('Error fetching commission data:', error);
      showToast({
        type: 'error',
        title: 'Error',
        message: 'Failed to load commission data',
        duration: 4000
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { bg: string; text: string }> = {
      PENDING: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
      PROCESSING: { bg: 'bg-blue-100', text: 'text-blue-800' },
      SHIPPED: { bg: 'bg-purple-100', text: 'text-purple-800' },
      DELIVERED: { bg: 'bg-green-100', text: 'text-green-800' },
      FULFILLED: { bg: 'bg-teal-100', text: 'text-teal-800' },
    };

    const { bg, text } = config[status] || { bg: 'bg-gray-100', text: 'text-gray-800' };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
        {status}
      </span>
    );
  };

  const handleExport = () => {
    showToast({
      type: 'info',
      title: 'Export Feature',
      message: 'Export functionality will be available soon',
      duration: 3000
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="p-8">
          <div className="flex items-center justify-center h-64">
            <div className="flex items-center space-x-2">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
              <span className="text-lg text-gray-600">Loading commission data...</span>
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
              <h1 className="text-3xl font-bold text-gray-900">Commission Management</h1>
              <p className="text-gray-600">Track and manage vendor commissions across the platform</p>
            </div>

            <div className="flex items-center space-x-3">
              {/* Period Selector */}
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
                <option value="365d">Last Year</option>
              </select>

              <button
                onClick={fetchCommissionData}
                disabled={refreshing}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2 disabled:opacity-50 transition-colors"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
              </button>

              <button 
                onClick={handleExport}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2 transition-colors"
              >
                <Download className="h-4 w-4" />
                <span>Export</span>
              </button>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
            {/* Total Platform Earnings */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <DollarSign className="h-5 w-5 text-blue-600" />
                </div>
                <TrendingUp className="h-4 w-4 text-green-600" />
      </div>
              <p className="text-sm text-gray-600 mb-1">Platform Earnings</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(summary.totalPlatformEarnings)}</p>
              <p className="text-xs text-gray-500 mt-1">Total sales revenue</p>
            </div>

            {/* Commission Collected */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div className="bg-green-100 p-2 rounded-lg">
                  <Percent className="h-5 w-5 text-green-600" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-green-600" />
          </div>
              <p className="text-sm text-gray-600 mb-1">Commission Collected</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(summary.totalCommissionCollected)}</p>
              <p className="text-xs text-gray-500 mt-1">Platform revenue</p>
        </div>

            {/* Vendor Payouts */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div className="bg-purple-100 p-2 rounded-lg">
                  <Wallet className="h-5 w-5 text-purple-600" />
                </div>
                <ArrowDownRight className="h-4 w-4 text-purple-600" />
              </div>
              <p className="text-sm text-gray-600 mb-1">Vendor Payouts</p>
              <p className="text-2xl font-bold text-purple-600">{formatCurrency(summary.totalVendorPayouts)}</p>
              <p className="text-xs text-gray-500 mt-1">Due to vendors</p>
            </div>

            {/* Total Orders */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div className="bg-yellow-100 p-2 rounded-lg">
                  <BarChart3 className="h-5 w-5 text-yellow-600" />
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-1">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900">{summary.totalOrders}</p>
              <p className="text-xs text-gray-500 mt-1">Completed orders</p>
            </div>

            {/* Average Commission Rate */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div className="bg-orange-100 p-2 rounded-lg">
                  <Percent className="h-5 w-5 text-orange-600" />
        </div>
              </div>
              <p className="text-sm text-gray-600 mb-1">Avg Commission</p>
              <p className="text-2xl font-bold text-gray-900">{summary.averageCommissionRate}%</p>
              <p className="text-xs text-gray-500 mt-1">Across all vendors</p>
            </div>

            {/* Active Vendors */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div className="bg-teal-100 p-2 rounded-lg">
                  <Users className="h-5 w-5 text-teal-600" />
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-1">Active Vendors</p>
              <p className="text-2xl font-bold text-gray-900">{summary.activeVendors}</p>
              <p className="text-xs text-gray-500 mt-1">Contributing vendors</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="border-b border-gray-200">
            <div className="flex space-x-8 px-6">
              <button
                onClick={() => {
                  setActiveTab('records');
                  setRecordsPage(1);
                }}
                className={`py-4 px-2 font-medium text-sm border-b-2 transition-colors ${
                  activeTab === 'records'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Commission Records
              </button>
              <button
                onClick={() => setActiveTab('breakdown')}
                className={`py-4 px-2 font-medium text-sm border-b-2 transition-colors ${
                  activeTab === 'breakdown'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Vendor Breakdown
              </button>
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'records' && (
              <div className="space-y-4">
                {/* Filters */}
                <div className="flex items-center space-x-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search by vendor name or order number..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">All Status</option>
                    <option value="PENDING">Pending</option>
                    <option value="PROCESSING">Processing</option>
                    <option value="SHIPPED">Shipped</option>
                    <option value="DELIVERED">Delivered</option>
                    <option value="FULFILLED">Fulfilled</option>
                  </select>
        </div>

                {/* Table */}
                {records.length > 0 ? (
                  <>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Order</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Vendor</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Date</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
                            <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Order Total</th>
                            <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Commission</th>
                            <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Vendor Payout</th>
                            <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Rate</th>
                          </tr>
                        </thead>
                        <tbody>
                          {records.map((record) => (
                            <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                              <td className="py-3 px-4">
                                <div className="flex items-center space-x-2">
                                  <span className="font-medium text-gray-900">{record.orderNumber}</span>
                                  <a 
                                    href={`/admin/orders/${record.id}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:text-blue-700"
                                  >
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center space-x-2">
                                  <Building className="h-4 w-4 text-gray-400" />
                                  <a
                                    href={`/admin/vendors/${record.vendorId}`}
                                    className="text-blue-600 hover:text-blue-700 font-medium"
                                  >
                                    {record.vendorName}
                                  </a>
                                </div>
                              </td>
                              <td className="py-3 px-4 text-sm text-gray-600">{formatDate(record.createdAt)}</td>
                              <td className="py-3 px-4">{getStatusBadge(record.status)}</td>
                              <td className="py-3 px-4 text-right font-medium text-gray-900">{formatCurrency(record.orderTotal)}</td>
                              <td className="py-3 px-4 text-right font-semibold text-green-600">{formatCurrency(record.commissionAmount)}</td>
                              <td className="py-3 px-4 text-right font-medium text-purple-600">{formatCurrency(record.vendorPayout)}</td>
                              <td className="py-3 px-4 text-center">
                                <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-xs font-medium">
                                  {record.commissionRate}%
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
          </div>

                    {/* Pagination */}
                    {recordsPagination && recordsPagination.pages > 1 && (
                      <div className="flex items-center justify-between pt-4">
                        <p className="text-sm text-gray-600">
                          Showing {((recordsPage - 1) * 20) + 1} to {Math.min(recordsPage * 20, recordsPagination.total)} of {recordsPagination.total} results
                        </p>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => setRecordsPage(prev => Math.max(1, prev - 1))}
                            disabled={recordsPage === 1}
                            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            Previous
                          </button>
                          <span className="px-4 py-2 text-sm text-gray-600">
                            Page {recordsPage} of {recordsPagination.pages}
                          </span>
                          <button
                            onClick={() => setRecordsPage(prev => Math.min(recordsPagination.pages, prev + 1))}
                            disabled={recordsPage === recordsPagination.pages}
                            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-12">
            <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No commission records found</h3>
                    <p className="text-gray-500">
                      {searchTerm || statusFilter !== 'all'
                        ? 'Try adjusting your search or filters'
                        : 'Commission records will appear here once orders are placed'}
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'breakdown' && (
              <div className="space-y-4">
                {breakdown.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Vendor</th>
                          <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Orders</th>
                          <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Total Sales</th>
                          <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Commission</th>
                          <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Vendor Payout</th>
                          <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Rate</th>
                          <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {breakdown.map((vendor) => (
                          <tr key={vendor.vendorId} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                            <td className="py-4 px-4">
                              <div className="flex items-center space-x-2">
                                <Building className="h-5 w-5 text-gray-400" />
                                <div>
                                  <p className="font-medium text-gray-900">{vendor.vendorName}</p>
                                  <p className="text-xs text-gray-500">@{vendor.vendorSlug}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4 text-center">
                              <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                                {vendor.orderCount}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-right font-semibold text-gray-900">{formatCurrency(vendor.totalSales)}</td>
                            <td className="py-4 px-4 text-right font-bold text-green-600">{formatCurrency(vendor.commissionCollected)}</td>
                            <td className="py-4 px-4 text-right font-semibold text-purple-600">{formatCurrency(vendor.vendorPayout)}</td>
                            <td className="py-4 px-4 text-center">
                              <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm font-medium">
                                {vendor.commissionRate}%
                              </span>
                            </td>
                            <td className="py-4 px-4 text-center">
                              <a
                                href={`/admin/vendors/${vendor.vendorId}`}
                                className="text-blue-600 hover:text-blue-700 font-medium text-sm inline-flex items-center space-x-1"
                              >
                                <span>View Details</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No vendor data available</h3>
            <p className="text-gray-500">
                      Vendor breakdown will appear here once commission data is available
            </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
