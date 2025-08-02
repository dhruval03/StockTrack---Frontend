'use client';
import React, { useState, useEffect } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts'
import {
  Package, Scan, CheckCircle, Clock, Users, Eye,
  ShoppingCart, Truck, Calendar, Bell, Search,
  ArrowUp, ArrowDown, Plus, Edit, Trash2, Filter,
  MoreHorizontal, AlertCircle, Check, X, RefreshCw
} from 'lucide-react'

export default function StaffDashboard() {
  // Staff-focused data - different from admin view
  const [dashboardData, setDashboardData] = useState({
    todayStats: {
      itemsProcessed: 89,
      ordersHandled: 24,
      stockUpdates: 15,
      tasksCompleted: 12
    },
    weeklyGoals: {
      itemsGoal: 500,
      itemsProgress: 312,
      ordersGoal: 150,
      ordersProgress: 98,
      accuracyGoal: 98,
      accuracyProgress: 96.5
    }
  })

  // Today's tasks data
  const todayTasks = [
    { id: 1, type: 'stock_check', item: 'Wireless Headphones', priority: 'high', status: 'pending', location: 'A-12-3' },
    { id: 2, type: 'receive_shipment', item: 'Office Chairs (x20)', priority: 'medium', status: 'in_progress', location: 'Dock-2' },
    { id: 3, type: 'update_inventory', item: 'Smartphone Cases', priority: 'low', status: 'completed', location: 'B-8-5' },
    { id: 4, type: 'quality_check', item: 'Bluetooth Speakers', priority: 'high', status: 'pending', location: 'C-15-2' },
    { id: 5, type: 'pack_order', item: 'Order #ORD-2024-156', priority: 'medium', status: 'in_progress', location: 'Pack-A' }
  ]

  // Recent activity data
  const recentActivity = [
    { id: 1, action: 'Updated stock', item: 'Laptop Bag', quantity: '+25', time: '10 minutes ago', user: 'You' },
    { id: 2, action: 'Completed order', item: 'Order #ORD-2024-155', quantity: '8 items', time: '25 minutes ago', user: 'You' },
    { id: 3, action: 'Stock check', item: 'Office Chair', quantity: '47 units', time: '1 hour ago', user: 'You' },
    { id: 4, action: 'Received shipment', item: 'Electronics Bundle', quantity: '+150', time: '2 hours ago', user: 'Sarah M.' },
    { id: 5, action: 'Quality check', item: 'Bluetooth Speaker', quantity: 'Passed', time: '3 hours ago', user: 'You' }
  ]

  // Quick access items - frequently managed items
  const quickAccessItems = [
    { id: 1, name: 'Wireless Headphones', sku: 'WH-001', stock: 156, location: 'A-12-3', status: 'in_stock' },
    { id: 2, name: 'Office Chair', sku: 'OC-045', stock: 8, location: 'B-5-1', status: 'low_stock' },
    { id: 3, name: 'Smartphone Case', sku: 'SC-089', stock: 0, location: 'C-8-9', status: 'out_of_stock' },
    { id: 4, name: 'Bluetooth Speaker', sku: 'BS-023', stock: 67, location: 'A-9-7', status: 'in_stock' },
    { id: 5, name: 'Desk Lamp', sku: 'DL-112', stock: 23, location: 'D-3-4', status: 'in_stock' },
    { id: 6, name: 'Mouse Pad', sku: 'MP-067', stock: 12, location: 'E-1-8', status: 'low_stock' }
  ]

  // Performance chart data
  const performanceData = [
    { day: 'Mon', processed: 78, accuracy: 98 },
    { day: 'Tue', processed: 85, accuracy: 96 },
    { day: 'Wed', processed: 92, accuracy: 99 },
    { day: 'Thu', processed: 89, accuracy: 97 },
    { day: 'Fri', processed: 95, accuracy: 98 },
    { day: 'Sat', processed: 68, accuracy: 95 },
    { day: 'Sun', processed: 45, accuracy: 97 }
  ]

  const getTaskIcon = (type) => {
    switch (type) {
      case 'stock_check':
        return <Package className="w-4 h-4" />
      case 'receive_shipment':
        return <Truck className="w-4 h-4" />
      case 'update_inventory':
        return <Edit className="w-4 h-4" />
      case 'quality_check':
        return <CheckCircle className="w-4 h-4" />
      case 'pack_order':
        return <ShoppingCart className="w-4 h-4" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 bg-green-100 dark:bg-green-900/20'
      case 'in_progress':
        return 'text-blue-600 bg-blue-100 dark:bg-blue-900/20'
      case 'pending':
        return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20'
      default:
        return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20'
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'border-l-red-500'
      case 'medium':
        return 'border-l-yellow-500'
      case 'low':
        return 'border-l-green-500'
      default:
        return 'border-l-gray-500'
    }
  }

  const getStockStatusColor = (status) => {
    switch (status) {
      case 'in_stock':
        return 'text-green-600 bg-green-100 dark:bg-green-900/20'
      case 'low_stock':
        return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20'
      case 'out_of_stock':
        return 'text-red-600 bg-red-100 dark:bg-red-900/20'
      default:
        return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="inventory-card p-3 shadow-sm">
                <Users className="w-7 h-7 text-indigo-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-black">Staff Dashboard</h1>
                <p className="text-base text-gray-600 mt-1">Your daily inventory management workspace</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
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
        {/* Today's Performance Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="inventory-card p-6 shadow-sm border-l-4 border-indigo-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Items Processed Today</p>
                <p className="text-3xl font-bold text-gray-900">{dashboardData.todayStats.itemsProcessed}</p>
                <p className="text-sm text-indigo-600 mt-1">Target: 100</p>
              </div>
              <Scan className="w-10 h-10 text-indigo-600" />
            </div>
          </div>

          <div className="inventory-card p-6 shadow-sm border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Orders Handled</p>
                <p className="text-3xl font-bold text-gray-900">{dashboardData.todayStats.ordersHandled}</p>
                <p className="text-sm text-purple-600 mt-1">Target: 30</p>
              </div>
              <ShoppingCart className="w-10 h-10 text-purple-600" />
            </div>
          </div>

          <div className="inventory-card p-6 shadow-sm border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Stock Updates</p>
                <p className="text-3xl font-bold text-gray-900">{dashboardData.todayStats.stockUpdates}</p>
                <p className="text-sm text-green-600 mt-1">Target: 20</p>
              </div>
              <Package className="w-10 h-10 text-green-600" />
            </div>
          </div>

          <div className="inventory-card p-6 shadow-sm border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Tasks Completed</p>
                <p className="text-3xl font-bold text-gray-900">{dashboardData.todayStats.tasksCompleted}</p>
                <p className="text-sm text-blue-600 mt-1">Target: 15</p>
              </div>
              <CheckCircle className="w-10 h-10 text-blue-600" />
            </div>
          </div>
        </div>

        {/* Progress Bars for Weekly Goals */}
        <div className="inventory-card p-6 shadow-sm mb-8">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Weekly Progress</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Items Processed</span>
                <span className="text-sm text-gray-600">{dashboardData.weeklyGoals.itemsProgress}/{dashboardData.weeklyGoals.itemsGoal}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-indigo-600 h-3 rounded-full transition-all duration-300" 
                  style={{ width: `${(dashboardData.weeklyGoals.itemsProgress / dashboardData.weeklyGoals.itemsGoal) * 100}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Orders Handled</span>
                <span className="text-sm text-gray-600">{dashboardData.weeklyGoals.ordersProgress}/{dashboardData.weeklyGoals.ordersGoal}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-purple-600 h-3 rounded-full transition-all duration-300" 
                  style={{ width: `${(dashboardData.weeklyGoals.ordersProgress / dashboardData.weeklyGoals.ordersGoal) * 100}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Accuracy Rate</span>
                <span className="text-sm text-gray-600">{dashboardData.weeklyGoals.accuracyProgress}%/{dashboardData.weeklyGoals.accuracyGoal}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-green-600 h-3 rounded-full transition-all duration-300" 
                  style={{ width: `${(dashboardData.weeklyGoals.accuracyProgress / dashboardData.weeklyGoals.accuracyGoal) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Today's Tasks */}
          <div className="inventory-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Today's Tasks</h3>
              <button className="text-indigo-600 hover:text-indigo-800 font-medium text-sm">View All</button>
            </div>
            <div className="space-y-4">
              {todayTasks.map((task) => (
                <div key={task.id} className={`flex items-center justify-between p-4 bg-gray-50 rounded-lg border-l-4 ${getPriorityColor(task.priority)}`}>
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      {getTaskIcon(task.type)}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">{task.item}</div>
                      <div className="text-sm text-gray-600">{task.location}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(task.status)}`}>
                      {task.status.replace('_', ' ')}
                    </span>
                    <button className="text-gray-400 hover:text-gray-600">
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Performance Chart */}
          <div className="inventory-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Weekly Performance</h3>
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={performanceData}>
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
                <Bar dataKey="processed" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Quick Access Items */}
          <div className="inventory-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Quick Access Items</h3>
              <div className="flex items-center space-x-2">
                <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                  <Filter className="w-4 h-4" />
                </button>
                <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="space-y-3">
              {quickAccessItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-all">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg flex items-center justify-center text-xs font-bold">
                      {item.sku.split('-')[0]}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{item.name}</div>
                      <div className="text-sm text-gray-600">{item.sku} • {item.location}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <div className="font-semibold text-gray-900">{item.stock}</div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStockStatusColor(item.status)}`}>
                        {item.status.replace('_', ' ')}
                      </span>
                    </div>
                    <button className="text-gray-400 hover:text-gray-600">
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="inventory-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Recent Activity</h3>
              <button className="text-indigo-600 hover:text-indigo-800 font-medium text-sm">View All</button>
            </div>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3 p-4 hover:bg-gray-50 rounded-lg transition-all">
                  <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <Package className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                      <p className="text-xs text-gray-500">{activity.time}</p>
                    </div>
                    <p className="text-sm text-gray-600">{activity.item}</p>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-xs text-indigo-600 font-medium">{activity.quantity}</p>
                      <p className="text-xs text-gray-500">by {activity.user}</p>
                    </div>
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