'use client';
import React, { useState, useEffect } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts'
import {
  Package, TrendingUp, AlertTriangle, IndianRupee, Users,
  ShoppingCart, Truck, Calendar, Bell, Settings,
  ArrowUp, ArrowDown, Eye, Filter, Download, RefreshCw
} from 'lucide-react'

export default function AdminDashboard() {
  // Sample data - in real app this would come from API
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalProducts: 1247,
      totalValue: 2847650.50,
      lowStockItems: 23,
      outOfStockItems: 8,
      totalOrders: 156,
      pendingOrders: 12,
      totalSuppliers: 45,
      activeSuppliers: 38
    },
    trends: {
      productsChange: 12.5,
      valueChange: 8.3,
      ordersChange: -3.2,
      suppliersChange: 5.1
    }
  })

  // Chart data
  const monthlyData = [
    { month: 'Jan', inventory: 2400, orders: 145, value: 2200000 },
    { month: 'Feb', inventory: 2600, orders: 162, value: 2350000 },
    { month: 'Mar', inventory: 2300, orders: 178, value: 2100000 },
    { month: 'Apr', inventory: 2800, orders: 134, value: 2600000 },
    { month: 'May', inventory: 2200, orders: 189, value: 2800000 },
    { month: 'Jun', inventory: 2900, orders: 156, value: 2900000 },
    { month: 'Jul', inventory: 2500, orders: 167, value: 2750000 }
  ]

  const categoryData = [
    { name: 'Electronics', value: 45, color: '#3B82F6' },
    { name: 'Furniture', value: 30, color: '#8B5CF6' },
    { name: 'Accessories', value: 15, color: '#F59E0B' },
    { name: 'Office Supplies', value: 10, color: '#10B981' }
  ]

  const topProducts = [
    { id: 1, name: 'Wireless Headphones', category: 'Electronics', sold: 245, revenue: 21825, trend: 'up' },
    { id: 2, name: 'Office Chair', category: 'Furniture', sold: 89, revenue: 26691, trend: 'up' },
    { id: 3, name: 'Smartphone Case', category: 'Accessories', sold: 156, revenue: 3898, trend: 'down' },
    { id: 4, name: 'Bluetooth Speaker', category: 'Electronics', sold: 78, revenue: 10139, trend: 'up' },
    { id: 5, name: 'Desk Lamp', category: 'Furniture', sold: 34, revenue: 2720, trend: 'down' }
  ]

  const recentAlerts = [
    { id: 1, type: 'low_stock', message: 'Office Chair is running low (8 items left)', time: '2 hours ago', severity: 'warning' },
    { id: 2, type: 'out_of_stock', message: 'Laptop Bag is out of stock', time: '4 hours ago', severity: 'error' },
    { id: 3, type: 'supplier', message: 'New shipment from Tech Distributors Inc arriving tomorrow', time: '6 hours ago', severity: 'info' },
    { id: 4, type: 'order', message: '12 new orders received today', time: '8 hours ago', severity: 'success' }
  ]

  const getAlertIcon = (type) => {
    switch (type) {
      case 'low_stock':
      case 'out_of_stock':
        return <AlertTriangle className="w-4 h-4" />
      case 'supplier':
        return <Truck className="w-4 h-4" />
      case 'order':
        return <ShoppingCart className="w-4 h-4" />
      default:
        return <Bell className="w-4 h-4" />
    }
  }

  const getAlertClass = (severity) => {
    switch (severity) {
      case 'error':
        return 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200'
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800 dark:bg-yellow-900/20 dark:border-yellow-800 dark:text-yellow-200'
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-200'
      case 'info':
        return 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-200'
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800 dark:bg-gray-900/20 dark:border-gray-800 dark:text-gray-200'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="inventory-card p-3 shadow-sm">
                <TrendingUp className="w-7 h-7 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-black">Admin Dashboard</h1>
                <p className="text-base text-secondary mt-1">Overview of your inventory management system</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="inventory-card p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary mb-1">Total Products</p>
                <p className="text-3xl font-bold text-foreground">{dashboardData.stats.totalProducts.toLocaleString()}</p>
                <div className="flex items-center mt-2">
                  <ArrowUp className="w-4 h-4 text-green-600 mr-1" />
                  <span className="text-sm text-green-600 font-medium">{dashboardData.trends.productsChange}%</span>
                </div>
              </div>
              <Package className="w-10 h-10 text-primary" />
            </div>
          </div>

          <div className="inventory-card p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary mb-1">Total Value</p>
                <p className="text-3xl font-bold text-green-600">₹{(dashboardData.stats.totalValue / 100000).toFixed(1)}L</p>
                <div className="flex items-center mt-2">
                  <ArrowUp className="w-4 h-4 text-green-600 mr-1" />
                  <span className="text-sm text-green-600 font-medium">{dashboardData.trends.valueChange}%</span>
                </div>
              </div>
              <IndianRupee className="w-10 h-10 text-green-600" />
            </div>
          </div>

          <div className="inventory-card p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary mb-1">Total Orders</p>
                <p className="text-3xl font-bold text-blue-600">{dashboardData.stats.totalOrders}</p>
                <div className="flex items-center mt-2">
                  <ArrowDown className="w-4 h-4 text-red-600 mr-1" />
                  <span className="text-sm text-red-600 font-medium">{Math.abs(dashboardData.trends.ordersChange)}%</span>
                </div>
              </div>
              <ShoppingCart className="w-10 h-10 text-blue-600" />
            </div>
          </div>

          <div className="inventory-card p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary mb-1">Active Suppliers</p>
                <p className="text-3xl font-bold text-purple-600">{dashboardData.stats.activeSuppliers}</p>
                <div className="flex items-center mt-2">
                  <ArrowUp className="w-4 h-4 text-green-600 mr-1" />
                  <span className="text-sm text-green-600 font-medium">{dashboardData.trends.suppliersChange}%</span>
                </div>
              </div>
              <Users className="w-10 h-10 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Alert Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="inventory-card p-6 shadow-sm border-l-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary mb-1">Low Stock Items</p>
                <p className="text-2xl font-bold text-yellow-600">{dashboardData.stats.lowStockItems}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-yellow-600" />
            </div>
          </div>

          <div className="inventory-card p-6 shadow-sm border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary mb-1">Out of Stock</p>
                <p className="text-2xl font-bold text-red-600">{dashboardData.stats.outOfStockItems}</p>
              </div>
              <div className="w-8 h-8 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center">
                <span className="text-red-600 font-bold text-sm">!</span>
              </div>
            </div>
          </div>

          <div className="inventory-card p-6 shadow-sm border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary mb-1">Pending Orders</p>
                <p className="text-2xl font-bold text-blue-600">{dashboardData.stats.pendingOrders}</p>
              </div>
              <Calendar className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Monthly Trends */}
          <div className="inventory-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-foreground">Monthly Trends</h3>
              <div className="flex items-center space-x-2">
                <button className="p-2 text-secondary hover:bg-muted rounded-lg transition-all">
                  <Filter className="w-4 h-4" />
                </button>
                <button className="p-2 text-secondary hover:bg-muted rounded-lg transition-all">
                  <Eye className="w-4 h-4" />
                </button>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="month" className="text-sm" />
                <YAxis className="text-sm" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Line type="monotone" dataKey="inventory" stroke="#3B82F6" strokeWidth={3} />
                <Line type="monotone" dataKey="orders" stroke="#10B981" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Category Distribution */}
          <div className="inventory-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-foreground">Category Distribution</h3>
              <button className="p-2 text-secondary hover:bg-muted rounded-lg transition-all">
                <TrendingUp className="w-4 h-4" />
              </button>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Top Products */}
          <div className="inventory-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-foreground">Top Products</h3>
              <button className="text-primary hover:text-accent font-medium text-sm">View All</button>
            </div>
            <div className="space-y-4">
              {topProducts.map((product, index) => (
                <div key={product.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-gradient-to-r from-primary to-accent text-white rounded-full flex items-center justify-center font-semibold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-semibold text-foreground">{product.name}</div>
                      <div className="text-sm text-secondary">{product.category}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-foreground">₹{product.revenue.toLocaleString()}</div>
                    <div className="flex items-center text-sm">
                      {product.trend === 'up' ? (
                        <ArrowUp className="w-3 h-3 text-green-600 mr-1" />
                      ) : (
                        <ArrowDown className="w-3 h-3 text-red-600 mr-1" />
                      )}
                      <span className="text-secondary">{product.sold} sold</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Alerts */}
          <div className="inventory-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-foreground">Recent Alerts</h3>
              <button className="text-primary hover:text-accent font-medium text-sm">Mark All Read</button>
            </div>
            <div className="space-y-4">
              {recentAlerts.map((alert) => (
                <div key={alert.id} className={`flex items-start space-x-3 p-4 rounded-lg border ${getAlertClass(alert.severity)}`}>
                  <div className="flex-shrink-0 mt-0.5">
                    {getAlertIcon(alert.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{alert.message}</p>
                    <p className="text-xs mt-1 opacity-70">{alert.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}