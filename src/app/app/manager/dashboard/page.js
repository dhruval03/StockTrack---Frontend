'use client';
import React, { useState } from 'react'
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts'
import {
  Target, TrendingUp, Users, Package, Clock, CheckCircle,
  AlertTriangle, Award, Activity, Settings, Search, Bell,
  ArrowUp, Calendar, Filter, Download,
  MoreHorizontal, UserCheck, Zap, BarChart3, Briefcase, 
  RefreshCw, Star
} from 'lucide-react'

export default function ManagerDashboard() {
  const [dashboardData, setDashboardData] = useState({
    teamMetrics: {
      totalStaff: 1,
      activeToday: 1,
      avgProductivity: 87.5,
      teamAccuracy: 96.2,
      completedTasks: 2,
      pendingTasks: 8
    },
    operationalKPIs: {
      orderFulfillment: 94.5,
      inventoryTurnover: 8.2,
      stockAccuracy: 97.8,
      customerSatisfaction: 92.0,
      costEfficiency: 85.3,
      processOptimization: 78.9
    },
    departmentGoals: {
      monthlyTarget: 2500,
      currentProgress: 1847,
      qualityTarget: 98.5,
      qualityAchieved: 96.2,
      efficiencyTarget: 90.0,
      efficiencyAchieved: 87.5
    }
  })

  // Team Performance Data
  const teamPerformance = [
    { name: 'Dhruv', role: 'Manager', tasksCompleted: 28, accuracy: 98.5, efficiency: 92, status: 'excellent' },
    { name: 'Jitu', role: 'Staff', tasksCompleted: 24, accuracy: 96.2, efficiency: 88, status: 'good' },
    { name: 'Amit', role: 'Staff', tasksCompleted: 31, accuracy: 97.8, efficiency: 94, status: 'excellent' },
  ]

  // Weekly Trends Data
  const weeklyTrends = [
    { day: 'Mon', productivity: 85, orders: 145, accuracy: 96, efficiency: 82 },
    { day: 'Tue', productivity: 89, orders: 162, accuracy: 97, efficiency: 86 },
    { day: 'Wed', productivity: 91, orders: 178, accuracy: 95, efficiency: 89 },
    { day: 'Thu', productivity: 88, orders: 156, accuracy: 98, efficiency: 91 },
    { day: 'Fri', productivity: 93, orders: 189, accuracy: 97, efficiency: 93 },
    { day: 'Sat', productivity: 79, orders: 134, accuracy: 96, efficiency: 85 },
    { day: 'Sun', productivity: 72, orders: 98, accuracy: 94, efficiency: 80 }
  ]

  // Process Optimization Data
  const processData = [
    { process: 'Order Processing', current: 87, target: 90, improvement: '+5.2%' },
    { process: 'Inventory Updates', current: 92, target: 95, improvement: '+3.1%' },
    { process: 'Quality Checks', current: 96, target: 98, improvement: '+1.8%' },
    { process: 'Shipment Prep', current: 84, target: 88, improvement: '+7.3%' },
    { process: 'Stock Reconciliation', current: 89, target: 92, improvement: '+4.5%' }
  ]

  // Department Workload Distribution
  const workloadData = [
    { department: 'Receiving', value: 28, color: '#3B82F6' },
    { department: 'Storage', value: 22, color: '#8B5CF6' },
    { department: 'Picking', value: 25, color: '#10B981' },
    { department: 'Packing', value: 15, color: '#F59E0B' },
    { department: 'Quality Control', value: 10, color: '#EF4444' }
  ]

  // Critical Issues & Priorities
  const criticalIssues = [
    { id: 1, issue: 'Stock discrepancy in Electronics section', priority: 'high', assignedTo: 'Sarah M.', eta: '2 hours', status: 'in_progress' },
    { id: 2, issue: 'Delayed shipment from Supplier XYZ', priority: 'medium', assignedTo: 'Mike R.', eta: '1 day', status: 'pending' },
    { id: 3, issue: 'Quality check backlog increasing', priority: 'high', assignedTo: 'Lisa K.', eta: '4 hours', status: 'assigned' },
    { id: 4, issue: 'Staff scheduling conflict next week', priority: 'low', assignedTo: 'HR Team', eta: '3 days', status: 'planned' }
  ]

  // Resource Allocation
  const resourceAllocation = [
    { resource: 'Staff Hours', allocated: 320, used: 287, efficiency: 89.7 },
    { resource: 'Equipment Usage', allocated: 100, used: 94, efficiency: 94.0 },
    { resource: 'Storage Space', allocated: 85, used: 78, efficiency: 91.8 },
    { resource: 'Transport Capacity', allocated: 75, used: 71, efficiency: 94.7 }
  ]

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

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'text-red-700 bg-red-100 border-l-red-500'
      case 'medium':
        return 'text-yellow-700 bg-yellow-100 border-l-yellow-500'
      case 'low':
        return 'text-green-700 bg-green-100 border-l-green-500'
      default:
        return 'text-gray-700 bg-gray-100 border-l-gray-500'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'in_progress':
        return <Clock className="w-4 h-4 text-blue-600" />
      case 'pending':
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />
      case 'assigned':
        return <UserCheck className="w-4 h-4 text-purple-600" />
      case 'planned':
        return <Calendar className="w-4 h-4 text-gray-600" />
      default:
        return <Activity className="w-4 h-4 text-gray-600" />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="inventory-card p-3 shadow-sm">
                <Target className="w-7 h-7 text-orange-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-black">Manager Dashboard</h1>
                <p className="text-base text-gray-600 mt-1">Team performance and operational oversight</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Key Performance Indicators */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="inventory-card p-6 shadow-sm border-l-4 border-orange-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Team Productivity</p>
                <p className="text-3xl font-bold text-gray-900">{dashboardData.teamMetrics.avgProductivity}%</p>
                <div className="flex items-center mt-2">
                  <ArrowUp className="w-4 h-4 text-green-600 mr-1" />
                  <span className="text-sm text-green-600 font-medium">+5.2%</span>
                </div>
              </div>
              <TrendingUp className="w-10 h-10 text-orange-600" />
            </div>
          </div>

          <div className="inventory-card p-6 shadow-sm border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Order Fulfillment</p>
                <p className="text-3xl font-bold text-gray-900">{dashboardData.operationalKPIs.orderFulfillment}%</p>
                <div className="flex items-center mt-2">
                  <ArrowUp className="w-4 h-4 text-green-600 mr-1" />
                  <span className="text-sm text-green-600 font-medium">+2.1%</span>
                </div>
              </div>
              <CheckCircle className="w-10 h-10 text-blue-600" />
            </div>
          </div>

          <div className="inventory-card p-6 shadow-sm border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Team Accuracy</p>
                <p className="text-3xl font-bold text-gray-900">{dashboardData.teamMetrics.teamAccuracy}%</p>
                <div className="flex items-center mt-2">
                  <ArrowUp className="w-4 h-4 text-green-600 mr-1" />
                  <span className="text-sm text-green-600 font-medium">+1.3%</span>
                </div>
              </div>
              <Award className="w-10 h-10 text-green-600" />
            </div>
          </div>

          <div className="inventory-card p-6 shadow-sm border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Active Staff</p>
                <p className="text-3xl font-bold text-gray-900">{dashboardData.teamMetrics.activeToday}/{dashboardData.teamMetrics.totalStaff}</p>
                <p className="text-sm text-purple-600 mt-1">83% attendance</p>
              </div>
              <Users className="w-10 h-10 text-purple-600" />
            </div>
          </div>
        </div>


        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Weekly Performance Trends */}
          <div className="inventory-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Weekly Performance Trends</h3>
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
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
          </div>

          {/* Workload Distribution */}
          <div className="inventory-card p-6 shadow-sm">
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Team Performance */}
          <div className="inventory-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Team Performance</h3>
              <button className="text-orange-600 hover:text-orange-800 font-medium text-sm">Manage Team</button>
            </div>
            <div className="space-y-4">
              {teamPerformance.map((member, index) => (
                <div key={index} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition-all">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full flex items-center justify-center font-semibold text-sm">
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">{member.name}</div>
                      <div className="text-sm text-gray-600">{member.role}</div>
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
                      {member.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Critical Issues */}
          <div className="inventory-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Critical Issues & Priorities</h3>
              <button className="text-orange-600 hover:text-orange-800 font-medium text-sm">View All</button>
            </div>
            <div className="space-y-4">
              {criticalIssues.map((issue) => (
                <div key={issue.id} className={`p-4 rounded-lg border-l-4 ${getPriorityColor(issue.priority)}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900 text-sm">{issue.issue}</h4>
                        {getStatusIcon(issue.status)}
                      </div>
                      <div className="flex items-center justify-between text-sm text-gray-600">
                        <span>Assigned to: <span className="font-medium">{issue.assignedTo}</span></span>
                        <span>ETA: {issue.eta}</span>
                      </div>
                    </div>
                    <button className="text-gray-400 hover:text-gray-600 ml-4">
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Process Optimization & Resource Allocation */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Process Optimization */}
          <div className="inventory-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Process Optimization</h3>
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                <BarChart3 className="w-4 h-4" />
              </button>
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
                    <span className="text-sm text-gray-600">Current: {process.current}%</span>
                    <span className="text-sm text-gray-600">Target: {process.target}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-orange-500 to-red-500 h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${(process.current / process.target) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Resource Allocation */}
          <div className="inventory-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Resource Allocation</h3>
              <button className="text-orange-600 hover:text-orange-800 font-medium text-sm">Optimize</button>
            </div>
            <div className="space-y-4">
              {resourceAllocation.map((resource, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg flex items-center justify-center">
                        <Briefcase className="w-4 h-4" />
                      </div>
                      <span className="font-medium text-gray-900">{resource.resource}</span>
                    </div>
                    <span className="text-sm font-semibold text-green-600">{resource.efficiency}%</span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                    <span>Used: {resource.used}%</span>
                    <span>Allocated: {resource.allocated}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-green-500 to-teal-500 h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${resource.efficiency}%` }}
                    ></div>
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