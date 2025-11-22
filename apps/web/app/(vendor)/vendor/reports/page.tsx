'use client';

import { useState } from 'react';
import { FileText, Download, BarChart3, TrendingUp, DollarSign, ShoppingBag, Users, Package } from 'lucide-react';

export default function VendorReportsPage() {
  const [selectedPeriod, setSelectedPeriod] = useState('30d');
  const [selectedReport, setSelectedReport] = useState('overview');

  const reportTypes = [
    { id: 'overview', name: 'Overview Report', icon: BarChart3 },
    { id: 'sales', name: 'Sales Report', icon: DollarSign },
    { id: 'products', name: 'Product Performance', icon: Package },
    { id: 'customers', name: 'Customer Report', icon: Users }
  ];

  const quickStats = [
    { title: 'Total Revenue', value: 'PKR 0', change: '+0%', color: 'green' },
    { title: 'Orders', value: '0', change: '+0%', color: 'blue' },
    { title: 'Products Sold', value: '0', change: '+0%', color: 'purple' },
    { title: 'New Customers', value: '0', change: '+0%', color: 'indigo' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
              <p className="text-gray-600">Generate detailed reports for your store performance</p>
            </div>
            <div className="flex items-center space-x-3">
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
                <option value="12m">Last 12 months</option>
              </select>
              <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2">
                <Download className="h-4 w-4" />
                <span>Export Report</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {quickStats.map((stat, index) => (
            <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 bg-${stat.color}-50 rounded-lg flex items-center justify-center`}>
                  <TrendingUp className={`h-6 w-6 text-${stat.color}-600`} />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-green-600 font-medium">{stat.change}</span>
                <span className="text-gray-500 ml-1">vs last period</span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Report Types Sidebar */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Report Types</h3>
            <div className="space-y-2">
              {reportTypes.map((report) => (
                <button
                  key={report.id}
                  onClick={() => setSelectedReport(report.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    selectedReport === report.id
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <report.icon className="h-5 w-5" />
                  <span>{report.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Report Content */}
          <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                {reportTypes.find(r => r.id === selectedReport)?.name}
              </h3>
            </div>
            <div className="p-6">
              {selectedReport === 'overview' && (
                <div className="space-y-6">
                  <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Overview chart would be rendered here</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Top Products</h4>
                      <div className="space-y-2">
                        {['Wireless Headphones', 'USB-C Charger', 'Phone Case'].map((product, i) => (
                          <div key={i} className="flex justify-between items-center">
                            <span className="text-sm text-gray-700">{product}</span>
                            <span className="text-sm font-medium text-gray-900">{(45 - i * 10)} sales</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Revenue by Category</h4>
                      <div className="space-y-2">
                        {['Electronics', 'Accessories', 'Cases'].map((category, i) => (
                          <div key={i} className="flex justify-between items-center">
                            <span className="text-sm text-gray-700">{category}</span>
                            <span className="text-sm font-medium text-gray-900">PKR {(50000 - i * 15000).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {selectedReport === 'sales' && (
                <div className="space-y-6">
                  <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <DollarSign className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Sales chart would be rendered here</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-gray-900">PKR 156,780</p>
                      <p className="text-sm text-gray-500">Total Sales</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-gray-900">PKR 5,226</p>
                      <p className="text-sm text-gray-500">Average Order Value</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-gray-900">30</p>
                      <p className="text-sm text-gray-500">Orders per Day</p>
                    </div>
                  </div>
                </div>
              )}

              {selectedReport === 'products' && (
                <div className="space-y-6">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sales</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Revenue</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Views</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {[
                          { name: 'Wireless Headphones', sales: 156, revenue: 89000, views: 1250 },
                          { name: 'USB-C Charger', sales: 89, revenue: 67000, views: 890 },
                          { name: 'Phone Case', sales: 67, revenue: 54000, views: 567 }
                        ].map((product, i) => (
                          <tr key={i}>
                            <td className="px-4 py-3 text-sm font-medium text-gray-900">{product.name}</td>
                            <td className="px-4 py-3 text-sm text-gray-900">{product.sales}</td>
                            <td className="px-4 py-3 text-sm text-gray-900">PKR {product.revenue.toLocaleString()}</td>
                            <td className="px-4 py-3 text-sm text-gray-900">{product.views}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {selectedReport === 'customers' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-gray-900">892</p>
                      <p className="text-sm text-gray-500">Total Customers</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-gray-900">68%</p>
                      <p className="text-sm text-gray-500">Repeat Customers</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-gray-900">PKR 5,226</p>
                      <p className="text-sm text-gray-500">Avg Customer Value</p>
                    </div>
                  </div>
                  <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Customer analytics chart would be rendered here</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
