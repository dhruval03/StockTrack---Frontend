'use client'
import React, { useState, useEffect } from 'react'
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts'
import {
  Target, TrendingUp, Users, Package, Clock, CheckCircle,
  AlertTriangle, Award, Activity, Settings, Search, Bell,
  ArrowUp, Calendar, Filter, Download,
  MoreHorizontal, UserCheck, Zap, BarChart3, Briefcase, 
  RefreshCw, Star, Loader2
} from 'lucide-react'
import { 
  getManagerDashboardStats, 
  getTeamPerformance, 
  getWeeklyTrends,
  getPendingTransfers,
  getLowStockAlerts
} from '@/app/lib/managerApi'
import { toast } from 'sonner'

export default function ManagerDashboard() {
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [dashboardData, setDashboardData] = useState(null)
  const [teamPerformance, setTeamPerformance] = useState([])
  const [weeklyTrends, setWeeklyTrends] = useState([])
  const [pendingTransfers, setPendingTransfers] = useState([])
  const [lowStockAlerts, setLowStockAlerts] = useState([])

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      const [stats, performance, trends, transfers, alerts] = await Promise.all([
        getManagerDashboardStats(),
        getTeamPerformance(),
        getWeeklyTrends(),
        getPendingTransfers(),
        getLowStockAlerts()
      ])

      console.log('📊 Dashboard Stats:', stats)
      console.log('👥 Team Performance:', performance)
      console.log('📈 Weekly Trends:', trends)

      setDashboardData(stats)
      setTeamPerformance(performance)
      setWeeklyTrends(trends)
      setPendingTransfers(transfers)
      setLowStockAlerts(alerts)

      toast.success('Dashboard loaded successfully')
    } catch (err) {
      console.error('Dashboard load error:', err)
      toast.error('Failed to load dashboard', {
        description: err.message
      })
    } finally {
      setLoading(false)
    }
  }

  const refreshData = async () => {
    setRefreshing(true)
    try {
      await loadDashboardData()
    } finally {
      setRefreshing(false)
    }
  }

  // Workload distribution - mock data (enhance based on your needs)
  const workloadData = [
    { department: 'Receiving', value: 28, color: '#3B82F6' },
    { department: 'Storage', value: 22, color: '#8B5CF6' },
    { department: 'Picking', value: 25, color: '#10B981' },
    { department: 'Packing', value: 15, color: '#F59E0B' },
    { department: 'Quality Control', value: 10, color: '#EF4444' }
  ]

  // Process optimization data - calculate from real metrics
  const processData = dashboardData ? [
    { 
      process: 'Order Processing', 
      current: dashboardData.operationalKPIs.orderFulfillment, 
      target: 95, 
      improvement: '+5.2%' 
    },
    { 
      process: 'Inventory Accuracy', 
      current: dashboardData.operationalKPIs.stockAccuracy, 
      target: 98, 
      improvement: '+3.1%' 
    },
    { 
      process: 'Transfer Efficiency', 
      current: dashboardData.operationalKPIs.processOptimization, 
      target: 92, 
      improvement: '+4.5%' 
    }
  ] : []

  const getPerformanceColor = (status) => {
    switch (status) {
      case 'excellent':
        return 'text-green-700 bg-green-100 border-green-200'
      case 'good':
        return 'text-blue-700 bg-blue-100 border-blue-200'
      case 'average':
        return 'text-yellow-700 bg-yellow-100 border-yellow-200'
      case 'needs_improvement':
        return 'text-red-700 bg-red-100 border-red-200'
      default:
        return 'text-gray-700 bg-gray-100 border-gray-200'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-orange-600 mx-auto mb-4 animate-spin" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Loading Dashboard...</h3>
          <p className="text-gray-600">Please wait while we fetch your data</p>
        </div>
      </div>
    )
  }

  if (!dashboardData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Data Available</h3>
          <p className="text-gray-600">Unable to load dashboard data</p>
          <button 
            onClick={loadDashboardData}
            className="mt-4 px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-orange-100 p-3 rounded-lg shadow-sm">
                <Target className="w-7 h-7 text-orange-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-black">Manager Dashboard</h1>
                <p className="text-base text-gray-600 mt-1">Team performance and operational oversight</p>
              </div>
            </div>
            <button
              onClick={refreshData}
              disabled={refreshing}
              className="p-2 text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-all disabled:opacity-50"
              title="Refresh Dashboard"
            >
              <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Key Performance Indicators */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-sm border-l-4 border-orange-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Team Productivity</p>
                <p className="text-3xl font-bold text-gray-900">
                  {dashboardData.teamMetrics.avgProductivity.toFixed(1)}%
                </p>
                <div className="flex items-center mt-2">
                  <ArrowUp className="w-4 h-4 text-green-600 mr-1" />
                  <span className="text-sm text-green-600 font-medium">+5.2%</span>
                </div>
              </div>
              <TrendingUp className="w-10 h-10 text-orange-600" />
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-sm border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Order Fulfillment</p>
                <p className="text-3xl font-bold text-gray-900">
                  {dashboardData.operationalKPIs.orderFulfillment.toFixed(1)}%
                </p>
                <div className="flex items-center mt-2">
                  <ArrowUp className="w-4 h-4 text-green-600 mr-1" />
                  <span className="text-sm text-green-600 font-medium">+2.1%</span>
                </div>
              </div>
              <CheckCircle className="w-10 h-10 text-blue-600" />
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-sm border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Stock Accuracy</p>
                <p className="text-3xl font-bold text-gray-900">
                  {dashboardData.operationalKPIs.stockAccuracy.toFixed(1)}%
                </p>
                <div className="flex items-center mt-2">
                  <ArrowUp className="w-4 h-4 text-green-600 mr-1" />
                  <span className="text-sm text-green-600 font-medium">+1.3%</span>
                </div>
              </div>
              <Award className="w-10 h-10 text-green-600" />
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-sm border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Active Staff</p>
                <p className="text-3xl font-bold text-gray-900">
                  {dashboardData.teamMetrics.activeToday}/{dashboardData.teamMetrics.totalStaff}
                </p>
                <p className="text-sm text-purple-600 mt-1">
                  {((dashboardData.teamMetrics.activeToday / dashboardData.teamMetrics.totalStaff) * 100).toFixed(0)}% attendance
                </p>
              </div>
              <Users className="w-10 h-10 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Weekly Performance Trends */}
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Weekly Performance Trends</h3>
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
            {weeklyTrends.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={weeklyTrends}>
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
                  <Area type="monotone" dataKey="productivity" stackId="1" stroke="#f97316" fill="#fed7aa" />
                  <Area type="monotone" dataKey="efficiency" stackId="1" stroke="#3b82f6" fill="#bfdbfe" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-gray-500">
                No trend data available
              </div>
            )}
          </div>

          {/* Workload Distribution */}
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Department Workload</h3>
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                <BarChart3 className="w-4 h-4" />
              </button>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={workloadData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {workloadData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Team Performance & Critical Issues */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Team Performance */}
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Team Performance</h3>
              <span className="text-sm text-gray-600">{teamPerformance.length} members</span>
            </div>
            <div className="space-y-4">
              {teamPerformance.length > 0 ? (
                teamPerformance.map((member) => (
                  <div key={member.id} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition-all">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full flex items-center justify-center font-semibold text-sm">
                        {member.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">{member.name}</div>
                        <div className="text-sm text-gray-600">{member.role} • {member.warehouse}</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-center">
                        <div className="text-sm font-medium text-gray-900">{member.tasksCompleted}</div>
                        <div className="text-xs text-gray-600">Tasks</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-medium text-gray-900">{member.accuracy}%</div>
                        <div className="text-xs text-gray-600">Accuracy</div>
                      </div>
                      <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getPerformanceColor(member.status)}`}>
                        {member.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No team members found
                </div>
              )}
            </div>
          </div>

          {/* Low Stock Alerts */}
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Low Stock Alerts</h3>
              <span className="text-sm font-medium text-red-600">{lowStockAlerts.length} items</span>
            </div>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {lowStockAlerts.length > 0 ? (
                lowStockAlerts.map((alert, index) => (
                  <div key={index} className={`p-4 rounded-lg border-l-4 ${
                    alert.severity === 'critical' ? 'border-red-500 bg-red-50' :
                    alert.severity === 'high' ? 'border-orange-500 bg-orange-50' :
                    'border-yellow-500 bg-yellow-50'
                  }`}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 text-sm">{alert.name}</h4>
                        <p className="text-xs text-gray-600 mt-1">
                          SKU: {alert.sku} • {alert.warehouse}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-sm">
                          <span className="text-gray-600">
                            Current: <span className="font-medium">{alert.currentStock} {alert.unit}</span>
                          </span>
                          <span className="text-gray-600">
                            Min: <span className="font-medium">{alert.minStock} {alert.unit}</span>
                          </span>
                        </div>
                      </div>
                      <AlertTriangle className={`w-5 h-5 ${
                        alert.severity === 'critical' ? 'text-red-600' :
                        alert.severity === 'high' ? 'text-orange-600' :
                        'text-yellow-600'
                      }`} />
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
                  All items are well stocked
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Process Optimization & Pending Transfers */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Process Optimization */}
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Process Optimization</h3>
            </div>
            <div className="space-y-4">
              {processData.map((process, index) => (
                <div key={index} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-medium text-gray-900">{process.process}</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-green-600 font-medium">{process.improvement}</span>
                      <ArrowUp className="w-3 h-3 text-green-600" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Current: {process.current.toFixed(1)}%</span>
                    <span className="text-sm text-gray-600">Target: {process.target}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-orange-500 to-red-500 h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${Math.min(100, (process.current / process.target) * 100)}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pending Transfers */}
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Pending Transfers</h3>
              <span className="text-sm font-medium text-orange-600">{pendingTransfers.length} pending</span>
            </div>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {pendingTransfers.length > 0 ? (
                pendingTransfers.map((transfer) => (
                  <div key={transfer.id} className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 text-sm">{transfer.requestNumber}</h4>
                        <p className="text-xs text-gray-600 mt-1">
                          From: {transfer.fromWarehouse.name} → To: {transfer.toWarehouse.name}
                        </p>
                      </div>
                      <Clock className="w-4 h-4 text-orange-600" />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Items: {transfer.items.length}</span>
                      <span className="text-gray-600">By: {transfer.createdBy.name}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
                  No pending transfers
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}