'use client'
import React, { useState, useEffect } from 'react'
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, BarChart, Bar
} from 'recharts'
import {
  Users, UserPlus, UserCheck, UserX, Crown, Shield, User,
  Clock, Truck, Award, TrendingUp, Activity, Search,
  Filter, MoreVertical, Edit, Trash2, Mail, Phone,
  MapPin, Star, AlertCircle, CheckCircle, XCircle,
  Eye, Package, RefreshCw, Settings, Target, Zap, Loader2
} from 'lucide-react'
import { getMyTeam } from '@/app/lib/managerApi'
import { createUser, updateUser, deleteUser, toggleUserStatus } from '@/app/lib/userApi'
import { toast } from 'sonner'

export default function TeamManagement() {
  const [activeTab, setActiveTab] = useState('overview')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedRole, setSelectedRole] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [showAddMember, setShowAddMember] = useState(false)
  const [teamMembers, setTeamMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [newMember, setNewMember] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'STAFF',
    warehouseId: ''
  })

  // Fetch team members on component mount
  useEffect(() => {
    loadTeamMembers()
  }, [])

  const loadTeamMembers = async () => {
    try {
      setLoading(true)
      const data = await getMyTeam()
      console.log('📋 Team members loaded:', data)
      setTeamMembers(data)
      toast.success(`Loaded ${data.length} team members`)
    } catch (err) {
      console.error('Error loading team members:', err)
      toast.error('Failed to load team members', {
        description: err.message
      })
      setTeamMembers([])
    } finally {
      setLoading(false)
    }
  }

  const refreshTeamMembers = async () => {
    setRefreshing(true)
    try {
      await loadTeamMembers()
    } finally {
      setRefreshing(false)
    }
  }

  const handleAddMember = async () => {
    if (!newMember.name || !newMember.email || !newMember.password || !newMember.role) {
      toast.error('Please fill in all required fields', {
        description: 'Name, email, password, and role are required'
      })
      return
    }
    
    try {
      // Get logged-in user ID from localStorage
      const loggedInUserId = localStorage.getItem('userId') || sessionStorage.getItem('userId')
      
      const userData = {
        ...newMember,
        warehouseId: newMember.warehouseId ? parseInt(newMember.warehouseId) : undefined,
        managerId: loggedInUserId ? parseInt(loggedInUserId) : undefined
      }
      
      await createUser(userData)
      setShowAddMember(false)
      setNewMember({ name: '', email: '', phone: '', password: '', role: 'STAFF', warehouseId: '' })
      await loadTeamMembers()
      toast.success('Team member added successfully!')
    } catch (err) {
      toast.error('Failed to add member', {
        description: err.message
      })
    }
  }

  const handleDeleteMember = async (id, memberName) => {
    if (!confirm(`Are you sure you want to delete ${memberName}?`)) return
    
    try {
      await deleteUser(id)
      await loadTeamMembers()
      toast.success(`${memberName} deleted successfully`)
    } catch (err) {
      toast.error('Failed to delete member', {
        description: err.message
      })
    }
  }

  const handleToggleStatus = async (id, memberName, currentStatus) => {
    const newStatus = !currentStatus
    const action = newStatus ? 'activated' : 'deactivated'
    
    try {
      await toggleUserStatus(id, newStatus)
      await loadTeamMembers()
      toast.success(`${memberName} ${action}`)
    } catch (err) {
      toast.error('Failed to update status', {
        description: err.message
      })
    }
  }

  // Calculate team statistics from actual data
  const teamStats = {
    totalMembers: teamMembers.length,
    activeMembers: teamMembers.filter(m => m.status === true).length,
    inactiveMembers: teamMembers.filter(m => m.status === false).length,
    onLeave: 0,
    performanceScore: 87.5,
    completionRate: teamMembers.length > 0 ? ((teamMembers.filter(m => m.status).length / teamMembers.length) * 100).toFixed(1) : 0,
    responseTime: 2.3
  }

  // Performance data for charts (mock data - can be enhanced with real data)
  const monthlyPerformance = [
    { month: 'Jan', performance: 85, productivity: 78, satisfaction: 82 },
    { month: 'Feb', performance: 88, productivity: 82, satisfaction: 85 },
    { month: 'Mar', performance: 82, productivity: 79, satisfaction: 80 },
    { month: 'Apr', performance: 90, productivity: 87, satisfaction: 88 },
    { month: 'May', performance: 87, productivity: 85, satisfaction: 86 },
    { month: 'Jun', performance: 92, productivity: 89, satisfaction: 91 },
    { month: 'Jul', performance: 89, productivity: 86, satisfaction: 88 }
  ]

  const getRoleIcon = (role) => {
    if (role?.includes('MANAGER') || role?.includes('Manager')) return <Crown className="w-4 h-4" />
    if (role?.includes('ADMIN') || role?.includes('Admin')) return <Shield className="w-4 h-4" />
    return <User className="w-4 h-4" />
  }

  const getStatusColor = (status) => {
    return status === true 
      ? 'text-green-600 bg-green-100 dark:bg-green-900/20'
      : 'text-red-600 bg-red-100 dark:bg-red-900/20'
  }

  const getStatusIcon = (status) => {
    return status === true 
      ? <CheckCircle className="w-4 h-4" />
      : <XCircle className="w-4 h-4" />
  }

  const getStatusText = (status) => {
    return status === true ? 'Active' : 'Inactive'
  }

  const filteredMembers = teamMembers.filter(member => {
    const matchesSearch = member.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         member.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         member.role?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesRole = selectedRole === 'all' || member.role?.toLowerCase() === selectedRole.toLowerCase()
    
    const matchesStatus = selectedStatus === 'all' || 
                         (selectedStatus === 'active' && member.status === true) ||
                         (selectedStatus === 'inactive' && member.status === false)
    
    return matchesSearch && matchesRole && matchesStatus
  })

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-green-50 to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-green-600 animate-spin mx-auto mb-4" />
          <p className="text-lg text-gray-600">Loading your team...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-green-50 to-emerald-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-white p-3 rounded-xl shadow-sm">
                <Users className="w-7 h-7 text-green-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Team Management</h1>
                <p className="text-base text-gray-600 mt-1">Manage your team members and track performance</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button 
                onClick={refreshTeamMembers}
                disabled={refreshing}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all disabled:opacity-50"
                title="Refresh data"
              >
                <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="bg-white p-1 shadow-sm mb-8 inline-flex rounded-lg">
          {['overview', 'members', 'performance'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-md font-medium transition-all capitalize ${
                activeTab === tab
                  ? 'bg-green-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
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
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Total Members</p>
                    <p className="text-3xl font-bold text-gray-900">{teamStats.totalMembers}</p>
                    <div className="flex items-center mt-2">
                      <Activity className="w-4 h-4 text-green-600 mr-1" />
                      <span className="text-sm text-green-600 font-medium">Your team</span>
                    </div>
                  </div>
                  <Users className="w-10 h-10 text-green-600" />
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Active Members</p>
                    <p className="text-3xl font-bold text-green-600">{teamStats.activeMembers}</p>
                    <div className="flex items-center mt-2">
                      <Activity className="w-4 h-4 text-green-600 mr-1" />
                      <span className="text-sm text-green-600 font-medium">
                        {teamStats.completionRate}% active
                      </span>
                    </div>
                  </div>
                  <UserCheck className="w-10 h-10 text-green-600" />
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Inactive Members</p>
                    <p className="text-3xl font-bold text-red-600">{teamStats.inactiveMembers}</p>
                    <div className="flex items-center mt-2">
                      <UserX className="w-4 h-4 text-red-600 mr-1" />
                      <span className="text-sm text-red-600 font-medium">
                        {teamStats.totalMembers > 0 
                          ? ((teamStats.inactiveMembers / teamStats.totalMembers) * 100).toFixed(1)
                          : 0}% inactive
                      </span>
                    </div>
                  </div>
                  <UserX className="w-10 h-10 text-red-600" />
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Team Status</p>
                    <p className="text-3xl font-bold text-purple-600">{teamStats.completionRate}%</p>
                    <div className="flex items-center mt-2">
                      <Target className="w-4 h-4 text-purple-600 mr-1" />
                      <span className="text-sm text-purple-600 font-medium">Activity Rate</span>
                    </div>
                  </div>
                  <CheckCircle className="w-10 h-10 text-purple-600" />
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              {/* Performance Trends */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-900">Team Performance Trends</h3>
                  <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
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
                    <Line type="monotone" dataKey="performance" stroke="#10B981" strokeWidth={3} />
                    <Line type="monotone" dataKey="productivity" stroke="#059669" strokeWidth={3} />
                    <Line type="monotone" dataKey="satisfaction" stroke="#F59E0B" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Role Distribution */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-900">Team by Role</h3>
                  <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                    <TrendingUp className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-4">
                  {['ADMIN', 'MANAGER', 'STAFF'].map((role) => {
                    const count = teamMembers.filter(m => m.role === role).length
                    const percentage = teamStats.totalMembers > 0 
                      ? ((count / teamStats.totalMembers) * 100).toFixed(1)
                      : 0
                    return (
                      <div key={role}>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            {getRoleIcon(role)}
                            <span className="font-medium text-gray-900">{role}</span>
                          </div>
                          <span className="text-sm font-bold text-gray-900">{count} ({percentage}%)</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Members Tab */}
        {activeTab === 'members' && (
          <div>
            {/* Search and Filters */}
            <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search members..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-600 focus:border-transparent"
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-600 focus:border-transparent"
                  >
                    <option value="all">All Roles</option>
                    <option value="admin">Admin</option>
                    <option value="manager">Manager</option>
                    <option value="staff">Staff</option>
                  </select>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-600 focus:border-transparent"
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                  <button
                    onClick={() => setShowAddMember(true)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all font-medium flex items-center space-x-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Add Member</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Members List */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredMembers.length === 0 ? (
                <div className="col-span-2 bg-white rounded-xl p-12 shadow-sm text-center">
                  <Users className="w-16 h-16 text-gray-400 mx-auto mb-4 opacity-50" />
                  <h3 className="text-xl font-bold text-gray-900 mb-2">No Team Members Found</h3>
                  <p className="text-gray-600 mb-4">
                    {teamMembers.length === 0 
                      ? "You haven't added any team members yet" 
                      : "Try adjusting your search or filters"}
                  </p>
                  <button
                    onClick={() => setShowAddMember(true)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all font-medium"
                  >
                    Add First Member
                  </button>
                </div>
              ) : (
                filteredMembers.map((member) => (
                  <div key={member.id} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-all">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                          {member.name?.split(' ').map(n => n[0]).join('').toUpperCase() || '?'}
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900 text-lg">{member.name || 'Unknown'}</h4>
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            {getRoleIcon(member.role)}
                            <span>{member.role || 'No role assigned'}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button 
                          onClick={() => handleToggleStatus(member.id, member.name, member.status)}
                          className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(member.status)} cursor-pointer hover:opacity-80 transition-all`}
                        >
                          {getStatusIcon(member.status)}
                          <span>{getStatusText(member.status)}</span>
                        </button>
                        <button className="p-1 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Mail className="w-4 h-4" />
                        <span>{member.email || 'No email'}</span>
                      </div>
                      {member.warehouse && (
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <MapPin className="w-4 h-4" />
                          <span>
                            {member.warehouse.name}
                            {member.warehouse.location && ` • ${member.warehouse.location}`}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                        <div className="text-xs text-gray-500">
                          Member since {new Date(member.createdAt).toLocaleDateString()}
                        </div>
                        <div className="text-xs text-gray-600">
                          ID: {member.id}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end space-x-2 mt-4 pt-4 border-t border-gray-100">
                      <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteMember(member.id, member.name)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Performance Tab */}
        {activeTab === 'performance' && (
          <div>
            {/* Performance Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-xl p-6 shadow-sm text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="font-bold text-2xl text-gray-900 mb-1">87.5%</h3>
                <p className="text-sm text-gray-600">Average Performance</p>
                <div className="mt-2 text-xs text-green-600 font-medium">+5.2% vs last month</div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="font-bold text-2xl text-gray-900 mb-1">{teamStats.completionRate}%</h3>
                <p className="text-sm text-gray-600">Team Activity</p>
                <div className="mt-2 text-xs text-green-600 font-medium">Real-time data</div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="font-bold text-2xl text-gray-900 mb-1">2.3h</h3>
                <p className="text-sm text-gray-600">Avg Response Time</p>
                <div className="mt-2 text-xs text-red-600 font-medium">-0.5h improvement</div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm text-center">
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Star className="w-8 h-8 text-yellow-600" />
                </div>
                <h3 className="font-bold text-2xl text-gray-900 mb-1">4.6</h3>
                <p className="text-sm text-gray-600">Team Satisfaction</p>
                <div className="mt-2 text-xs text-green-600 font-medium">Excellent rating</div>
              </div>
            </div>

            {/* Team Members by Status */}
            <div className="bg-white rounded-xl p-6 shadow-sm mb-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Team Members Overview</h3>
              {teamMembers.length > 0 ? (
                <div className="space-y-4">
                  {teamMembers.slice(0, 10).map((member) => (
                    <div key={member.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                          {member.name?.split(' ').map(n => n[0]).join('').toUpperCase() || '?'}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">{member.name}</div>
                          <div className="text-sm text-gray-600">{member.role}</div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className={`px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(member.status)}`}>
                          {getStatusIcon(member.status)}
                          <span>{getStatusText(member.status)}</span>
                        </div>
                        <div className="text-sm text-gray-600">
                          {member.warehouse?.name || 'No warehouse'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No team members to display
                </div>
              )}
            </div>
          </div>
        )}

      </div>

      {/* Add Member Modal */}
      {showAddMember && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-8 shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Add New Member</h2>
              <button 
                onClick={() => setShowAddMember(false)}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Full Name <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter full name"
                  value={newMember.name}
                  onChange={(e) => setNewMember({...newMember, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Email Address <span className="text-red-600">*</span>
                </label>
                <input
                  type="email"
                  placeholder="Enter email address"
                  value={newMember.email}
                  onChange={(e) => setNewMember({...newMember, email: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Password <span className="text-red-600">*</span>
                </label>
                <input
                  type="password"
                  placeholder="Enter password"
                  value={newMember.password}
                  onChange={(e) => setNewMember({...newMember, password: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">Phone Number</label>
                <input
                  type="tel"
                  placeholder="Enter phone number"
                  value={newMember.phone}
                  onChange={(e) => setNewMember({...newMember, phone: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Role <span className="text-red-600">*</span>
                </label>
                <select 
                  value={newMember.role}
                  onChange={(e) => setNewMember({...newMember, role: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                >
                  <option value="STAFF">Staff</option>
                  <option value="MANAGER">Manager</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">Warehouse ID (Optional)</label>
                <input
                  type="number"
                  placeholder="Enter warehouse ID"
                  value={newMember.warehouseId}
                  onChange={(e) => setNewMember({...newMember, warehouseId: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">Leave empty if not assigning to a warehouse</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3 mt-8">
              <button 
                onClick={handleAddMember}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-all font-medium"
              >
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