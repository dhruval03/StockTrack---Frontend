'use client';
import React, { useState, useEffect } from 'react'
import {
  Package, Scan, CheckCircle, Clock, Users, Eye, Search,
  ShoppingCart, Truck, Calendar, Bell, Plus, Edit, Trash2,
  Filter, MoreHorizontal, AlertCircle, Check, X, RefreshCw,
  MapPin, User, Star, ArrowRight, ArrowUp, ArrowDown,
  PlayCircle, PauseCircle, XCircle, ChevronDown, SortAsc
} from 'lucide-react'

export default function StaffTasksPage() {
  const [selectedFilter, setSelectedFilter] = useState('all')
  const [selectedPriority, setSelectedPriority] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('priority')
  const [showCompleted, setShowCompleted] = useState(true)

  // Comprehensive task data
  const [tasks, setTasks] = useState([
    {
      id: 1,
      title: 'Stock Count - Electronics Section',
      type: 'stock_check',
      description: 'Perform physical count of all electronics items in section A',
      priority: 'high',
      status: 'pending',
      assignedBy: 'Sarah Johnson',
      location: 'Section A-12-3',
      estimatedTime: '2 hours',
      dueDate: '2025-08-02',
      dueTime: '14:00',
      items: ['Wireless Headphones', 'Bluetooth Speakers', 'Phone Cases'],
      notes: 'Focus on high-value items first',
      createdAt: '2025-08-02T08:00:00',
      progress: 0
    },
    {
      id: 2,
      title: 'Receive Shipment - Office Furniture',
      type: 'receive_shipment',
      description: 'Process incoming shipment of office chairs and desks',
      priority: 'high',
      status: 'in_progress',
      assignedBy: 'Mike Chen',
      location: 'Dock-2',
      estimatedTime: '3 hours',
      dueDate: '2025-08-02',
      dueTime: '16:00',
      items: ['Office Chairs (x20)', 'Standing Desks (x10)', 'Filing Cabinets (x5)'],
      notes: 'Check for damages during unloading',
      createdAt: '2025-08-02T09:30:00',
      progress: 45,
      startedAt: '2025-08-02T10:00:00'
    },
    {
      id: 3,
      title: 'Update Inventory - Accessories',
      type: 'update_inventory',
      description: 'Update system inventory for smartphone accessories',
      priority: 'medium',
      status: 'pending',
      assignedBy: 'Lisa Wang',
      location: 'B-8-5',
      estimatedTime: '1 hour',
      dueDate: '2025-08-02',
      dueTime: '17:00',
      items: ['Phone Cases', 'Screen Protectors', 'Charging Cables'],
      notes: 'Use barcode scanner for accuracy',
      createdAt: '2025-08-02T07:15:00',
      progress: 0
    },
    {
      id: 4,
      title: 'Quality Check - Audio Equipment',
      type: 'quality_check',
      description: 'Inspect returned audio equipment for defects',
      priority: 'high',
      status: 'pending',
      assignedBy: 'David Kim',
      location: 'QC-Station-1',
      estimatedTime: '2.5 hours',
      dueDate: '2025-08-02',
      dueTime: '15:30',
      items: ['Bluetooth Speakers (x8)', 'Wireless Headphones (x12)'],
      notes: 'Document any defects found',
      createdAt: '2025-08-02T08:45:00',
      progress: 0
    },
    {
      id: 5,
      title: 'Pack Orders - Priority Shipments',
      type: 'pack_order',
      description: 'Pack and prepare priority orders for shipment',
      priority: 'high',
      status: 'in_progress',
      assignedBy: 'Emily Davis',
      location: 'Pack-Station-A',
      estimatedTime: '1.5 hours',
      dueDate: '2025-08-02',
      dueTime: '13:00',
      items: ['Order #ORD-2024-156', 'Order #ORD-2024-157', 'Order #ORD-2024-158'],
      notes: 'Use priority packaging materials',
      createdAt: '2025-08-02T11:00:00',
      progress: 30,
      startedAt: '2025-08-02T11:15:00'
    },
    {
      id: 6,
      title: 'Reorganize Storage Area',
      type: 'organization',
      description: 'Reorganize and optimize storage in section C',
      priority: 'low',
      status: 'pending',
      assignedBy: 'Tom Wilson',
      location: 'Section C',
      estimatedTime: '4 hours',
      dueDate: '2025-08-03',
      dueTime: '16:00',
      items: ['Storage Bins', 'Label Printer', 'Measurement Tools'],
      notes: 'Create more efficient layout',
      createdAt: '2025-08-01T16:30:00',
      progress: 0
    },
    {
      id: 7,
      title: 'Equipment Maintenance',
      type: 'maintenance',
      description: 'Perform routine maintenance on warehouse equipment',
      priority: 'medium',
      status: 'completed',
      assignedBy: 'Sarah Johnson',
      location: 'Equipment Bay',
      estimatedTime: '2 hours',
      dueDate: '2025-08-02',
      dueTime: '10:00',
      items: ['Forklift #3', 'Scanner #12', 'Scale #7'],
      notes: 'Replace worn parts as needed',
      createdAt: '2025-08-02T06:00:00',
      progress: 100,
      completedAt: '2025-08-02T09:45:00'
    }
  ])

  const getTaskIcon = (type) => {
    switch (type) {
      case 'stock_check':
        return <Package className="w-5 h-5" />
      case 'receive_shipment':
        return <Truck className="w-5 h-5" />
      case 'update_inventory':
        return <Edit className="w-5 h-5" />
      case 'quality_check':
        return <CheckCircle className="w-5 h-5" />
      case 'pack_order':
        return <ShoppingCart className="w-5 h-5" />
      case 'organization':
        return <Users className="w-5 h-5" />
      case 'maintenance':
        return <RefreshCw className="w-5 h-5" />
      default:
        return <Clock className="w-5 h-5" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-green-700 bg-green-100 border-green-200 dark:bg-green-900/20 dark:border-green-800 dark:text-green-200'
      case 'in_progress':
        return 'text-blue-700 bg-blue-100 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-200'
      case 'pending':
        return 'text-yellow-700 bg-yellow-100 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800 dark:text-yellow-200'
      case 'overdue':
        return 'text-red-700 bg-red-100 border-red-200 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200'
      default:
        return 'text-gray-700 bg-gray-100 border-gray-200 dark:bg-gray-900/20 dark:border-gray-800 dark:text-gray-200'
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'border-l-red-500 bg-red-50/50'
      case 'medium':
        return 'border-l-yellow-500 bg-yellow-50/50'
      case 'low':
        return 'border-l-green-500 bg-green-50/50'
      default:
        return 'border-l-gray-500 bg-gray-50/50'
    }
  }

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high':
        return <ArrowUp className="w-4 h-4 text-red-600" />
      case 'medium':
        return <ArrowRight className="w-4 h-4 text-yellow-600" />
      case 'low':
        return <ArrowDown className="w-4 h-4 text-green-600" />
      default:
        return null
    }
  }

  const handleTaskAction = (taskId, action) => {
    setTasks(prevTasks =>
      prevTasks.map(task => {
        if (task.id === taskId) {
          switch (action) {
            case 'start':
              return { ...task, status: 'in_progress', startedAt: new Date().toISOString() }
            case 'pause':
              return { ...task, status: 'pending' }
            case 'complete':
              return { ...task, status: 'completed', progress: 100, completedAt: new Date().toISOString() }
            case 'cancel':
              return { ...task, status: 'cancelled' }
            default:
              return task
          }
        }
        return task
      })
    )
  }

  const getTaskActions = (task) => {
    switch (task.status) {
      case 'pending':
        return (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleTaskAction(task.id, 'start')}
              className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-all"
              title="Start Task"
            >
              <PlayCircle className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleTaskAction(task.id, 'cancel')}
              className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-all"
              title="Cancel Task"
            >
              <XCircle className="w-4 h-4" />
            </button>
          </div>
        )
      case 'in_progress':
        return (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleTaskAction(task.id, 'complete')}
              className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-all"
              title="Complete Task"
            >
              <Check className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleTaskAction(task.id, 'pause')}
              className="p-2 text-yellow-600 hover:bg-yellow-100 rounded-lg transition-all"
              title="Pause Task"
            >
              <PauseCircle className="w-4 h-4" />
            </button>
          </div>
        )
      case 'completed':
        return (
          <div className="flex items-center space-x-2">
            <button className="p-2 text-gray-400" disabled>
              <Check className="w-4 h-4" />
            </button>
          </div>
        )
      default:
        return null
    }
  }

  const filteredTasks = tasks.filter(task => {
    const matchesFilter = selectedFilter === 'all' || task.type === selectedFilter
    const matchesPriority = selectedPriority === 'all' || task.priority === selectedPriority
    const matchesStatus = selectedStatus === 'all' || task.status === selectedStatus
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchQuery.toLowerCase())
    const showTask = showCompleted || task.status !== 'completed'
    
    return matchesFilter && matchesPriority && matchesStatus && matchesSearch && showTask
  })

  const taskStats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    inProgress: tasks.filter(t => t.status === 'in_progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
    highPriority: tasks.filter(t => t.priority === 'high').length
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="inventory-card p-3 shadow-sm">
                <CheckCircle className="w-7 h-7 text-indigo-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-black">My Tasks</h1>
                <p className="text-base text-gray-600 mt-1">Manage and track your assigned tasks</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                <Bell className="w-5 h-5" />
              </button>
              <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-all flex items-center space-x-2">
                <Plus className="w-4 h-4" />
                <span>New Task</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Task Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <div className="inventory-card p-4 shadow-sm">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{taskStats.total}</p>
              <p className="text-sm text-gray-600">Total Tasks</p>
            </div>
          </div>
          <div className="inventory-card p-4 shadow-sm">
            <div className="text-center">
              <p className="text-2xl font-bold text-yellow-600">{taskStats.pending}</p>
              <p className="text-sm text-gray-600">Pending</p>
            </div>
          </div>
          <div className="inventory-card p-4 shadow-sm">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{taskStats.inProgress}</p>
              <p className="text-sm text-gray-600">In Progress</p>
            </div>
          </div>
          <div className="inventory-card p-4 shadow-sm">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{taskStats.completed}</p>
              <p className="text-sm text-gray-600">Completed</p>
            </div>
          </div>
          <div className="inventory-card p-4 shadow-sm">
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">{taskStats.highPriority}</p>
              <p className="text-sm text-gray-600">High Priority</p>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="inventory-card p-6 shadow-sm mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0 md:space-x-4">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              
              <select
                value={selectedFilter}
                onChange={(e) => setSelectedFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="all">All Types</option>
                <option value="stock_check">Stock Check</option>
                <option value="receive_shipment">Receive Shipment</option>
                <option value="update_inventory">Update Inventory</option>
                <option value="quality_check">Quality Check</option>
                <option value="pack_order">Pack Order</option>
                <option value="organization">Organization</option>
                <option value="maintenance">Maintenance</option>
              </select>

              <select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="all">All Priorities</option>
                <option value="high">High Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="low">Low Priority</option>
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div className="flex items-center space-x-4">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={showCompleted}
                  onChange={(e) => setShowCompleted(e.target.checked)}
                  className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-sm text-gray-700">Show Completed</span>
              </label>
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                <SortAsc className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Tasks List */}
        <div className="space-y-4">
          {filteredTasks.map((task) => (
            <div key={task.id} className={`inventory-card p-6 shadow-sm border-l-4 ${getPriorityColor(task.priority)}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                  <div className="flex-shrink-0 p-3 bg-indigo-100 rounded-lg">
                    {getTaskIcon(task.type)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{task.title}</h3>
                        <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                      </div>
                      <div className="flex items-center space-x-2 ml-4">
                        {getPriorityIcon(task.priority)}
                        <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(task.status)}`}>
                          {task.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <MapPin className="w-4 h-4" />
                        <span>{task.location}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>{task.estimatedTime}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>{task.dueDate} at {task.dueTime}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <User className="w-4 h-4" />
                        <span>by {task.assignedBy}</span>
                      </div>
                    </div>

                    {task.status === 'in_progress' && (
                      <div className="mt-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700">Progress</span>
                          <span className="text-sm text-gray-600">{task.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-indigo-600 h-2 rounded-full transition-all duration-300" 
                            style={{ width: `${task.progress}%` }}
                          ></div>
                        </div>
                      </div>
                    )}

                    <div className="mt-4">
                      <p className="text-sm font-medium text-gray-700 mb-2">Items:</p>
                      <div className="flex flex-wrap gap-2">
                        {task.items.map((item, index) => (
                          <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md">
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>

                    {task.notes && (
                      <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <p className="text-sm text-yellow-800">
                          <strong>Note:</strong> {task.notes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2 ml-4">
                  {getTaskActions(task)}
                  <button className="p-2 text-gray-400 hover:text-gray-600">
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredTasks.length === 0 && (
          <div className="inventory-card p-12 shadow-sm text-center">
            <CheckCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No tasks found</h3>
            <p className="text-gray-600">Try adjusting your filters or search terms.</p>
          </div>
        )}
      </div>
    </div>
  )
}