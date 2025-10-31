'use client';
import React, { useState } from 'react'
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, BarChart, Bar
} from 'recharts'
import {
  Users, UserPlus, UserCheck, UserX, Crown, Shield, User,
  Clock, Truck, Award, TrendingUp, Activity, Search,
  Filter, MoreVertical, Edit, Trash2, Mail, Phone,
  MapPin, Star, AlertCircle, CheckCircle, XCircle,
  Eye, Package, RefreshCw, Settings, Target, Zap
} from 'lucide-react'

export default function TeamManagement() {
  const [activeTab, setActiveTab] = useState('overview')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedRole, setSelectedRole] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [showAddMember, setShowAddMember] = useState(false)

  // Team statistics
  const teamStats = {
    totalMembers: 3,
    activeMembers: 3,
    inactiveMembers: 0,
    onLeave: 0,
    performanceScore: 87.5,
    completionRate: 94.2,
    responseTime: 2.3
  }

  // Team members data
  const teamMembers = [
    {
      id: 1,
      name: 'Dhruv',
      email: 'dhruv@stocktrack.com',
      phone: '+91 98765 43210',
      role: 'Warehouse Manager',
      department: 'Operations',
      status: 'active',
      avatar: null,
      joinDate: '2023-01-15',
      lastActive: '2 minutes ago',
      performance: 92,
      tasksCompleted: 156,
      location: 'Mumbai',
      shift: 'Morning',
      permissions: ['inventory_write', 'reports_read', 'team_read']
    },
    {
      id: 2,
      name: 'Jitu',
      email: 'jitu@stocktrack.com',
      phone: '+91 87654 32109',
      role: 'Staff',
      department: 'Analytics',
      status: 'active',
      avatar: null,
      joinDate: '2023-03-20',
      lastActive: '15 minutes ago',
      performance: 89,
      tasksCompleted: 134,
      location: 'Delhi',
      shift: 'Evening',
      permissions: ['reports_write', 'analytics_read']
    },
    {
      id: 3,
      name: 'Amit Patel',
      email: 'amit.patel@company.com',
      phone: '+91 76543 21098',
      role: 'Inventory Clerk',
      department: 'Operations',
      status: 'active',
      avatar: null,
      joinDate: '2023-05-10',
      lastActive: '1 hour ago',
      performance: 78,
      tasksCompleted: 89,
      location: 'Ahmedabad',
      shift: 'Morning',
      permissions: ['inventory_read', 'orders_read']
    },
  ]

  // Performance data for charts
  const monthlyPerformance = [
    { month: 'Jan', performance: 85, productivity: 78, satisfaction: 82 },
    { month: 'Feb', performance: 88, productivity: 82, satisfaction: 85 },
    { month: 'Mar', performance: 82, productivity: 79, satisfaction: 80 },
    { month: 'Apr', performance: 90, productivity: 87, satisfaction: 88 },
    { month: 'May', performance: 87, productivity: 85, satisfaction: 86 },
    { month: 'Jun', performance: 92, productivity: 89, satisfaction: 91 },
    { month: 'Jul', performance: 89, productivity: 86, satisfaction: 88 }
  ]

  const departmentStats = [
    { department: 'Operations', members: 8, performance: 89, color: '#3B82F6' },
    { department: 'Analytics', members: 4, performance: 92, color: '#10B981' },
    { department: 'Quality', members: 3, performance: 85, color: '#F59E0B' },
    { department: 'Logistics', members: 5, performance: 88, color: '#8B5CF6' },
    { department: 'Procurement', members: 4, performance: 91, color: '#EF4444' }
  ]

  const getRoleIcon = (role) => {
    if (role.includes('Manager')) return <Crown className="w-4 h-4" />
    if (role.includes('Analyst') || role.includes('Coordinator')) return <Shield className="w-4 h-4" />
    return <User className="w-4 h-4" />
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'text-green-600 bg-green-100 dark:bg-green-900/20'
      case 'inactive':
        return 'text-red-600 bg-red-100 dark:bg-red-900/20'
      case 'on_leave':
        return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20'
      default:
        return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-4 h-4" />
      case 'inactive':
        return <XCircle className="w-4 h-4" />
      case 'on_leave':
        return <Clock className="w-4 h-4" />
      default:
        return <AlertCircle className="w-4 h-4" />
    }
  }

  const getPerformanceColor = (score) => {
    if (score >= 90) return 'text-green-600'
    if (score >= 80) return 'text-blue-600'
    if (score >= 70) return 'text-yellow-600'
    return 'text-red-600'
  }

  const filteredMembers = teamMembers.filter(member => {
    const matchesSearch = member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         member.role.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRole = selectedRole === 'all' || member.role.toLowerCase().includes(selectedRole.toLowerCase())
    const matchesStatus = selectedStatus === 'all' || member.status === selectedStatus
    
    return matchesSearch && matchesRole && matchesStatus
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="inventory-card p-3 shadow-sm">
                <Users className="w-7 h-7 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-black">Team Management</h1>
                <p className="text-base text-secondary mt-1">Manage your inventory team and track performance</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              
              <button className="p-2 text-secondary hover:bg-muted rounded-lg transition-all">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="inventory-card p-1 shadow-sm mb-8 inline-flex rounded-lg">
          {['overview', 'members', 'performance'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-md font-medium transition-all capitalize ${
                activeTab === tab
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-secondary hover:text-foreground'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div>
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="inventory-card p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-secondary mb-1">Total Members</p>
                    <p className="text-3xl font-bold text-foreground">{teamStats.totalMembers}</p>
                    <div className="flex items-center mt-2">
                      <UserPlus className="w-4 h-4 text-green-600 mr-1" />
                      <span className="text-sm text-green-600 font-medium">{teamStats.newHires} new this month</span>
                    </div>
                  </div>
                  <Users className="w-10 h-10 text-primary" />
                </div>
              </div>

              <div className="inventory-card p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-secondary mb-1">Active Members</p>
                    <p className="text-3xl font-bold text-green-600">{teamStats.activeMembers}</p>
                    <div className="flex items-center mt-2">
                      <Activity className="w-4 h-4 text-green-600 mr-1" />
                      <span className="text-sm text-green-600 font-medium">
                        {((teamStats.activeMembers / teamStats.totalMembers) * 100).toFixed(1)}% active
                      </span>
                    </div>
                  </div>
                  <UserCheck className="w-10 h-10 text-green-600" />
                </div>
              </div>

              <div className="inventory-card p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-secondary mb-1">Performance Score</p>
                    <p className="text-3xl font-bold text-blue-600">{teamStats.performanceScore}%</p>
                    <div className="flex items-center mt-2">
                      <TrendingUp className="w-4 h-4 text-blue-600 mr-1" />
                      <span className="text-sm text-blue-600 font-medium">+3.2% from last month</span>
                    </div>
                  </div>
                  <Award className="w-10 h-10 text-blue-600" />
                </div>
              </div>

              <div className="inventory-card p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-secondary mb-1">Completion Rate</p>
                    <p className="text-3xl font-bold text-purple-600">{teamStats.completionRate}%</p>
                    <div className="flex items-center mt-2">
                      <Target className="w-4 h-4 text-purple-600 mr-1" />
                      <span className="text-sm text-purple-600 font-medium">Target: 95%</span>
                    </div>
                  </div>
                  <CheckCircle className="w-10 h-10 text-purple-600" />
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              {/* Performance Trends */}
              <div className="inventory-card p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-foreground">Team Performance Trends</h3>
                  <button className="p-2 text-secondary hover:bg-muted rounded-lg transition-all">
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={monthlyPerformance}>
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
                    <Line type="monotone" dataKey="performance" stroke="#3B82F6" strokeWidth={3} />
                    <Line type="monotone" dataKey="productivity" stroke="#10B981" strokeWidth={3} />
                    <Line type="monotone" dataKey="satisfaction" stroke="#F59E0B" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Department Performance */}
              <div className="inventory-card p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-foreground">Department Performance</h3>
                  <button className="p-2 text-secondary hover:bg-muted rounded-lg transition-all">
                    <TrendingUp className="w-4 h-4" />
                  </button>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={departmentStats}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="department" className="text-sm" />
                    <YAxis className="text-sm" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                    <Bar dataKey="performance" fill="#3B82F6" radius={4} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Members Tab */}
        {activeTab === 'members' && (
          <div>
            {/* Search and Filters */}
            <div className="inventory-card p-6 shadow-sm mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search members..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="all">All Roles</option>
                    <option value="manager">Managers</option>
                    <option value="analyst">Analysts</option>
                    <option value="clerk">Clerks</option>
                    <option value="coordinator">Coordinators</option>
                  </select>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="on_leave">On Leave</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Members List */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredMembers.map((member) => (
                <div key={member.id} className="inventory-card p-6 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-primary to-accent text-white rounded-full flex items-center justify-center font-bold text-lg">
                        {member.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <h4 className="font-bold text-foreground text-lg">{member.name}</h4>
                        <div className="flex items-center space-x-2 text-sm text-secondary">
                          {getRoleIcon(member.role)}
                          <span>{member.role}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(member.status)}`}>
                        {getStatusIcon(member.status)}
                        <span className="capitalize">{member.status.replace('_', ' ')}</span>
                      </span>
                      <button className="p-1 text-secondary hover:bg-muted rounded-lg transition-all">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-sm text-secondary">
                      <Mail className="w-4 h-4" />
                      <span>{member.email}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-secondary">
                      <Phone className="w-4 h-4" />
                      <span>{member.phone}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-secondary">
                      <MapPin className="w-4 h-4" />
                      <span>{member.location} • {member.shift} Shift</span>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                      <div className="flex items-center space-x-4">
                        <div className="text-center">
                          <div className={`font-bold text-lg ${getPerformanceColor(member.performance)}`}>
                            {member.performance}%
                          </div>
                          <div className="text-xs text-secondary">Performance</div>
                        </div>
                        <div className="text-center">
                          <div className="font-bold text-lg text-foreground">{member.tasksCompleted}</div>
                          <div className="text-xs text-secondary">Tasks Done</div>
                        </div>
                      </div>
                      <div className="text-xs text-secondary">
                        Last active: {member.lastActive}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end space-x-2 mt-4 pt-4 border-t border-gray-100">
                    <button className="p-2 text-secondary hover:bg-muted rounded-lg transition-all">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-secondary hover:bg-muted rounded-lg transition-all">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Performance Tab */}
        {activeTab === 'performance' && (
          <div>
            {/* Performance Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="inventory-card p-6 shadow-sm text-center">
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="font-bold text-2xl text-foreground mb-1">87.5%</h3>
                <p className="text-sm text-secondary">Average Performance</p>
                <div className="mt-2 text-xs text-green-600 font-medium">+5.2% vs last month</div>
              </div>

              <div className="inventory-card p-6 shadow-sm text-center">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="font-bold text-2xl text-foreground mb-1">94.2%</h3>
                <p className="text-sm text-secondary">Task Completion</p>
                <div className="mt-2 text-xs text-green-600 font-medium">Above target</div>
              </div>

              <div className="inventory-card p-6 shadow-sm text-center">
                <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="font-bold text-2xl text-foreground mb-1">2.3h</h3>
                <p className="text-sm text-secondary">Avg Response Time</p>
                <div className="mt-2 text-xs text-red-600 font-medium">-0.5h improvement</div>
              </div>

              <div className="inventory-card p-6 shadow-sm text-center">
                <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Star className="w-8 h-8 text-yellow-600" />
                </div>
                <h3 className="font-bold text-2xl text-foreground mb-1">4.6</h3>
                <p className="text-sm text-secondary">Team Satisfaction</p>
                <div className="mt-2 text-xs text-green-600 font-medium">Excellent rating</div>
              </div>
            </div>

            {/* Top Performers */}
            <div className="inventory-card p-6 shadow-sm mb-8">
              <h3 className="text-xl font-bold text-foreground mb-6">Top Performers This Month</h3>
              <div className="space-y-4">
                {teamMembers
                  .sort((a, b) => b.performance - a.performance)
                  .slice(0, 5)
                  .map((member, index) => (
                    <div key={member.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                          index === 0 ? 'bg-yellow-500 text-white' :
                          index === 1 ? 'bg-gray-400 text-white' :
                          index === 2 ? 'bg-yellow-600 text-white' :
                          'bg-gray-200 text-gray-600'
                        }`}>
                          {index + 1}
                        </div>
                        <div className="w-10 h-10 bg-gradient-to-r from-primary to-accent text-white rounded-full flex items-center justify-center font-bold text-sm">
                          {member.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <div className="font-semibold text-foreground">{member.name}</div>
                          <div className="text-sm text-secondary">{member.role}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`font-bold text-lg ${getPerformanceColor(member.performance)}`}>
                          {member.performance}%
                        </div>
                        <div className="text-sm text-secondary">{member.tasksCompleted} tasks</div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Add Member Modal */}
      {showAddMember && (
        <div className="fixed inset-0 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="inventory-card p-8 shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground">Add New Member</h2>
              <button 
                onClick={() => setShowAddMember(false)}
                className="p-2 text-secondary hover:bg-muted rounded-lg transition-all"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Full Name</label>
                <input
                  type="text"
                  placeholder="Enter full name"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Email Address</label>
                <input
                  type="email"
                  placeholder="Enter email address"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Phone Number</label>
                <input
                  type="tel"
                  placeholder="Enter phone number"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Role</label>
                <select className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent">
                  <option value="">Select a role</option>
                  <option value="stock_analyst">Stock Analyst</option>
                  <option value="inventory_clerk">Inventory Clerk</option>
                  <option value="quality_controller">Quality Controller</option>
                  <option value="logistics_coordinator">Logistics Coordinator</option>
                  <option value="purchase_manager">Purchase Manager</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Department</label>
                <select className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent">
                  <option value="">Select department</option>
                  <option value="operations">Operations</option>
                  <option value="analytics">Analytics</option>
                  <option value="quality">Quality</option>
                  <option value="logistics">Logistics</option>
                  <option value="procurement">Procurement</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Location</label>
                <input
                  type="text"
                  placeholder="Enter location"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Work Shift</label>
                <select className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent">
                  <option value="morning">Morning (9 AM - 5 PM)</option>
                  <option value="evening">Evening (3 PM - 11 PM)</option>
                  <option value="night">Night (11 PM - 7 AM)</option>
                </select>
              </div>
            </div>
            
            <div className="flex items-center space-x-3 mt-8">
              <button className="flex-1 bg-primary text-white py-2 px-4 rounded-lg hover:bg-primary/90 transition-all font-medium">
                Add Member
              </button>
              <button 
                onClick={() => setShowAddMember(false)}
                className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-all font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}