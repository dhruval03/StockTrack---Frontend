'use client';
import React, { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts'
import {
  Package, Users, ShoppingCart, Bell, Search,
  IndianRupee, TrendingUp, CreditCard, Wallet, RefreshCw,
  Plus, Eye, Filter, Calendar
} from 'lucide-react'
import { useRouter } from 'next/navigation';


export default function SalesStaffDashboard() {
  // Sales-focused data
  const [dashboardData] = useState({
    todayStats: {
      salesMade: 18,
      salesRevenue: 2847.50,
      averageTransaction: 158.19,
      itemsSold: 45
    },
    weeklyGoals: {
      salesGoal: 15000,
      salesProgress: 12450.75,
      transactionGoal: 120,
      transactionProgress: 87,
      itemsSoldGoal: 300,
      itemsSoldProgress: 215
    }
  })
    const router = useRouter();

  const handleaddsales =()=>{
    router.push('/app/staff/sales')
  }

  // Recent sales data
  const recentSales = [
    { id: 1, orderId: 'ORD-2024-189', customer: 'John Smith', items: 3, total: 189.99, payment: 'card', time: '5 mins ago' },
    { id: 2, orderId: 'ORD-2024-188', customer: 'Emma Wilson', items: 2, total: 129.98, payment: 'cash', time: '15 mins ago' },
    { id: 3, orderId: 'ORD-2024-187', customer: 'Michael Brown', items: 5, total: 345.50, payment: 'upi', time: '28 mins ago' },
    { id: 4, orderId: 'ORD-2024-186', customer: 'Sarah Davis', items: 1, total: 79.99, payment: 'card', time: '45 mins ago' },
    { id: 5, orderId: 'ORD-2024-185', customer: 'Walk-in Customer', items: 4, total: 256.00, payment: 'cash', time: '1 hour ago' },
    { id: 6, orderId: 'ORD-2024-184', customer: 'Robert Johnson', items: 2, total: 199.50, payment: 'upi', time: '1.5 hours ago' },
    { id: 7, orderId: 'ORD-2024-183', customer: 'Lisa Anderson', items: 3, total: 289.97, payment: 'card', time: '2 hours ago' }
  ]

  // Top selling items today
  const topSellingItems = [
    { id: 1, name: 'Wireless Headphones', sku: 'WH-001', unitsSold: 12, revenue: 959.88, stock: 156 },
    { id: 2, name: 'Phone Case Premium', sku: 'PCP-006', unitsSold: 8, revenue: 159.92, stock: 234 },
    { id: 3, name: 'Bluetooth Speaker', sku: 'PBS-003', unitsSold: 7, revenue: 349.93, stock: 67 },
    { id: 4, name: 'USB-C Cable', sku: 'UCC-005', unitsSold: 6, revenue: 77.94, stock: 445 },
    { id: 5, name: 'Wireless Mouse', sku: 'WM-004', unitsSold: 5, revenue: 124.95, stock: 189 },
    { id: 6, name: 'Laptop Bag', sku: 'LB-008', unitsSold: 4, revenue: 179.96, stock: 78 }
  ]

  // Sales chart data
  const salesChartData = [
    { day: 'Mon', sales: 2450, transactions: 15 },
    { day: 'Tue', sales: 3200, transactions: 20 },
    { day: 'Wed', sales: 2890, transactions: 18 },
    { day: 'Thu', sales: 3450, transactions: 22 },
    { day: 'Fri', sales: 4100, transactions: 26 },
    { day: 'Sat', sales: 2100, transactions: 13 },
    { day: 'Sun', sales: 1800, transactions: 11 }
  ]

  // Hourly sales data for today
  const hourlySalesData = [
    { hour: '9 AM', sales: 150 },
    { hour: '10 AM', sales: 280 },
    { hour: '11 AM', sales: 420 },
    { hour: '12 PM', sales: 380 },
    { hour: '1 PM', sales: 310 },
    { hour: '2 PM', sales: 290 },
    { hour: '3 PM', sales: 340 },
    { hour: '4 PM', sales: 390 },
    { hour: '5 PM', sales: 287.50 }
  ]

  // Payment method breakdown
  const paymentMethodData = [
    { name: 'Card', value: 45, color: '#6366f1' },
    { name: 'Cash', value: 30, color: '#10b981' },
    { name: 'UPI', value: 25, color: '#f59e0b' }
  ]

  const getPaymentIcon = (payment) => {
    switch (payment) {
      case 'card':
        return <CreditCard className="w-3 h-3" />
      case 'cash':
        return <IndianRupee className="w-3 h-3" />
      case 'upi':
        return <Wallet className="w-3 h-3" />
      default:
        return <IndianRupee className="w-3 h-3" />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-white p-3 rounded-xl shadow-sm">
                <ShoppingCart className="w-7 h-7 text-indigo-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-black">Sales Dashboard</h1>
                <p className="text-base text-gray-600 mt-1">Track your sales performance and revenue</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button onClick={handleaddsales} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all shadow-sm flex items-center space-x-2">
                <Plus className="w-4 h-4" />
                <span>New Sale</span>
              </button>
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                <Search className="w-5 h-5" />
              </button>
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                <Bell className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Sales Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border-l-4 border-emerald-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Sales Today</p>
                <p className="text-3xl font-bold text-gray-900">{dashboardData.todayStats.salesMade}</p>
                <p className="text-sm text-emerald-600 mt-1">Target: 25</p>
              </div>
              <ShoppingCart className="w-10 h-10 text-emerald-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border-l-4 border-teal-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Revenue Today</p>
                <p className="text-3xl font-bold text-gray-900">₹{dashboardData.todayStats.salesRevenue.toFixed(2)}</p>
                <p className="text-sm text-teal-600 mt-1">Target: ₹3,000</p>
              </div>
              <IndianRupee className="w-10 h-10 text-teal-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border-l-4 border-amber-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Avg Transaction</p>
                <p className="text-3xl font-bold text-gray-900">₹{dashboardData.todayStats.averageTransaction.toFixed(2)}</p>
                <p className="text-sm text-amber-600 mt-1">Up 12%</p>
              </div>
              <TrendingUp className="w-10 h-10 text-amber-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border-l-4 border-rose-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Items Sold</p>
                <p className="text-3xl font-bold text-gray-900">{dashboardData.todayStats.itemsSold}</p>
                <p className="text-sm text-rose-600 mt-1">Target: 60</p>
              </div>
              <Package className="w-10 h-10 text-rose-600" />
            </div>
          </div>
        </div>

        {/* Progress Bars for Weekly Goals */}
        <div className="bg-white rounded-xl p-6 shadow-sm mb-8">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Weekly Sales Goals</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Sales Revenue</span>
                <span className="text-sm text-gray-600">₹{dashboardData.weeklyGoals.salesProgress.toFixed(0)}/₹{dashboardData.weeklyGoals.salesGoal}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-teal-600 h-3 rounded-full transition-all duration-300" 
                  style={{ width: `${(dashboardData.weeklyGoals.salesProgress / dashboardData.weeklyGoals.salesGoal) * 100}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-1">{((dashboardData.weeklyGoals.salesProgress / dashboardData.weeklyGoals.salesGoal) * 100).toFixed(1)}% completed</p>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Transactions</span>
                <span className="text-sm text-gray-600">{dashboardData.weeklyGoals.transactionProgress}/{dashboardData.weeklyGoals.transactionGoal}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-purple-600 h-3 rounded-full transition-all duration-300" 
                  style={{ width: `${(dashboardData.weeklyGoals.transactionProgress / dashboardData.weeklyGoals.transactionGoal) * 100}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-1">{((dashboardData.weeklyGoals.transactionProgress / dashboardData.weeklyGoals.transactionGoal) * 100).toFixed(1)}% completed</p>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Items Sold</span>
                <span className="text-sm text-gray-600">{dashboardData.weeklyGoals.itemsSoldProgress}/{dashboardData.weeklyGoals.itemsSoldGoal}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-indigo-600 h-3 rounded-full transition-all duration-300" 
                  style={{ width: `${(dashboardData.weeklyGoals.itemsSoldProgress / dashboardData.weeklyGoals.itemsSoldGoal) * 100}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-1">{((dashboardData.weeklyGoals.itemsSoldProgress / dashboardData.weeklyGoals.itemsSoldGoal) * 100).toFixed(1)}% completed</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Weekly Sales Chart */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Weekly Sales Trend</h3>
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={salesChartData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="day" className="text-sm" />
                <YAxis className="text-sm" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Line type="monotone" dataKey="sales" stroke="#14b8a6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Hourly Sales Chart */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Today's Sales by Hour</h3>
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                <Calendar className="w-4 h-4" />
              </button>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={hourlySalesData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="hour" className="text-sm" />
                <YAxis className="text-sm" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Bar dataKey="sales" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Top Selling Items */}
          <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Top Selling Items Today</h3>
              <button className="text-indigo-600 hover:text-indigo-800 font-medium text-sm">View All</button>
            </div>
            <div className="space-y-3">
              {topSellingItems.map((item, index) => (
                <div key={item.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-all">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-lg flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{item.name}</div>
                      <div className="text-sm text-gray-600">{item.sku} • {item.stock} in stock</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-gray-900">₹{item.revenue.toFixed(2)}</div>
                    <div className="text-sm text-gray-600">{item.unitsSold} units</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Methods */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Payment Methods</h3>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={paymentMethodData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {paymentMethodData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {paymentMethodData.map((method) => (
                <div key={method.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: method.color }}></div>
                    <span className="text-sm text-gray-700">{method.name}</span>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">{method.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Sales */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">Recent Sales</h3>
            <div className="flex items-center space-x-2">
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                <Filter className="w-4 h-4" />
              </button>
              <button className="text-indigo-600 hover:text-indigo-800 font-medium text-sm">View All</button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Order ID</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Customer</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Items</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Total</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Payment</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Time</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Action</th>
                </tr>
              </thead>
              <tbody>
                {recentSales.map((sale) => (
                  <tr key={sale.id} className="border-b border-gray-100 hover:bg-gray-50 transition-all">
                    <td className="py-3 px-4">
                      <span className="font-medium text-indigo-600">{sale.orderId}</span>
                    </td>
                    <td className="py-3 px-4 text-gray-900">{sale.customer}</td>
                    <td className="py-3 px-4 text-gray-600">{sale.items} items</td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-gray-900">₹{sale.total.toFixed(2)}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center space-x-1 px-2 py-1 bg-gray-100 rounded-md text-xs font-medium text-gray-700">
                        {getPaymentIcon(sale.payment)}
                        <span className="capitalize">{sale.payment}</span>
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">{sale.time}</td>
                    <td className="py-3 px-4">
                      <button className="p-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-all">
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}