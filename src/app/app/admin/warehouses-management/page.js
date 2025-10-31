'use client'
import { useEffect, useState } from 'react'
import { Warehouse, Plus, Edit3, Trash2, Power, PowerOff, Search, MapPin, Users, UserCheck, AlertCircle } from 'lucide-react'
import {
    fetchAllWarehouses,
    createWarehouse,
    updateWarehouse,
    deleteWarehouse,
    toggleWarehouseStatus,
    assignUsersToWarehouse,
} from '@/app/lib/warehouseApi'
import { fetchAllUsers } from '@/app/lib/userApi'
import { getAuth, logout } from '@/app/utils/auth'

export default function ManageWarehousesPage() {
    const [warehouses, setWarehouses] = useState([])
    const [filteredWarehouses, setFilteredWarehouses] = useState([])
    const [users, setUsers] = useState([])
    const [managers, setManagers] = useState([])
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [showAssignUsers, setShowAssignUsers] = useState(false)
    const [editingWarehouse, setEditingWarehouse] = useState(null)
    const [selectedWarehouse, setSelectedWarehouse] = useState(null)
    const [selectedUserIds, setSelectedUserIds] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('ALL')
    const [formData, setFormData] = useState({
        name: '',
        location: '',
        managerId: '',
    })
    const [formErrors, setFormErrors] = useState({})

    useEffect(() => {
        const auth = getAuth()
        if (!auth?.token || auth?.user?.role !== 'ADMIN') {
            logout()
        } else {
            loadWarehouses()
            loadUsers()
        }
    }, [])

    useEffect(() => {
        // Apply filters
        let filtered = warehouses
        
        if (searchTerm) {
            filtered = filtered.filter(warehouse => 
                warehouse.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                warehouse.location.toLowerCase().includes(searchTerm.toLowerCase())
            )
        }
        
        if (statusFilter !== 'ALL') {
            filtered = filtered.filter(warehouse => 
                statusFilter === 'ACTIVE' ? warehouse.status : !warehouse.status
            )
        }
        
        setFilteredWarehouses(filtered)
    }, [warehouses, searchTerm, statusFilter])

    useEffect(() => {
        // Update managers list when users change (only ADMIN and MANAGER roles)
        const managerList = users.filter(user => 
            (user.role === 'ADMIN' || user.role === 'MANAGER') && user.status
        )
        setManagers(managerList)
    }, [users])

    const loadWarehouses = async () => {
        try {
            setLoading(true)
            const data = await fetchAllWarehouses()
            setWarehouses(data)
            setFilteredWarehouses(data)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const loadUsers = async () => {
        try {
            const data = await fetchAllUsers()
            setUsers(data)
        } catch (err) {
            console.error('Error loading users:', err.message)
            setError('Failed to load users')
        }
    }

    const validateForm = () => {
        const errors = {}

        if (!formData.name.trim()) {
            errors.name = 'Warehouse name is required'
        }

        if (!formData.location.trim()) {
            errors.location = 'Location is required'
        }

        if (!formData.managerId) {
            errors.managerId = 'Manager is required'
        }

        setFormErrors(errors)
        return Object.keys(errors).length === 0
    }

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this warehouse?')) return
        try {
            await deleteWarehouse(id)
            setError('')
            loadWarehouses()
        } catch (err) {
            setError(err.message)
        }
    }

    const openCreateForm = () => {
        setEditingWarehouse(null)
        setFormData({ name: '', location: '', managerId: '' })
        setFormErrors({})
        setShowForm(true)
    }

    const openEditForm = (warehouse) => {
        setEditingWarehouse(warehouse)
        setFormData({
            name: warehouse.name || '',
            location: warehouse.location || '',
            managerId: warehouse.manager?.id?.toString() || '',
        })
        setFormErrors({})
        setShowForm(true)
    }

    const openAssignUsers = (warehouse) => {
        setSelectedWarehouse(warehouse)
        setSelectedUserIds(warehouse.users?.map(u => u.id) || [])
        setShowAssignUsers(true)
    }

    const handleCreateOrUpdate = async (e) => {
        e.preventDefault()
        
        if (!validateForm()) {
            return
        }

        try {
            setError('')
            
            const submitData = {
                name: formData.name.trim(),
                location: formData.location.trim(),
                managerId: parseInt(formData.managerId),
            }

            if (!editingWarehouse) {
                await createWarehouse(submitData)
            } else {
                await updateWarehouse(editingWarehouse.id, submitData)
            }
            
            setShowForm(false)
            loadWarehouses()
            loadUsers()
        } catch (err) {
            setError(err.message || 'Operation failed')
        }
    }

    const handleToggleStatus = async (id) => {
        try {
            const warehouse = warehouses.find(w => w.id === id)
            if (!warehouse) {
                setError('Warehouse not found')
                return
            }
            const newStatus = !warehouse.status
            await toggleWarehouseStatus(id, newStatus)
            setError('')
            await loadWarehouses()
        } catch (error) {
            console.error('Status toggle failed:', error.message)
            setError('Failed to toggle warehouse status')
        }
    }

    const handleAssignUsers = async () => {
        try {
            setError('')
            await assignUsersToWarehouse(selectedWarehouse.id, selectedUserIds)
            setShowAssignUsers(false)
            loadWarehouses()
            loadUsers()
        } catch (err) {
            setError(err.message)
        }
    }

    const toggleUserSelection = (userId) => {
        setSelectedUserIds(prev => 
            prev.includes(userId) 
                ? prev.filter(id => id !== userId)
                : [...prev, userId]
        )
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50">
                <div className="flex items-center justify-center min-h-screen">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50">
            {/* Header */}
            <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="bg-white rounded-xl p-3 shadow-sm">
                                <Warehouse className="w-7 h-7 text-blue-600" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Warehouse Management</h1>
                                <p className="text-base text-gray-600 mt-1">Manage your warehouses and locations</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Total Warehouses</p>
                                <p className="text-3xl font-bold text-gray-900">{warehouses.length}</p>
                            </div>
                            <Warehouse className="w-10 h-10 text-blue-600" />
                        </div>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Active Warehouses</p>
                                <p className="text-3xl font-bold text-green-600">{warehouses.filter(w => w.status).length}</p>
                            </div>
                            <Power className="w-10 h-10 text-green-600" />
                        </div>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Total Staff</p>
                                <p className="text-3xl font-bold text-blue-600">
                                    {warehouses.reduce((acc, w) => acc + (w._count?.users || 0), 0)}
                                </p>
                            </div>
                            <Users className="w-10 h-10 text-blue-600" />
                        </div>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">With Managers</p>
                                <p className="text-3xl font-bold text-purple-600">
                                    {warehouses.filter(w => w.manager).length}
                                </p>
                            </div>
                            <UserCheck className="w-10 h-10 text-purple-600" />
                        </div>
                    </div>
                </div>

                {/* Controls */}
                <div className="bg-white rounded-xl p-6 mb-8 shadow-sm">
                    <div className="flex flex-col lg:flex-row gap-6 lg:items-center lg:justify-between">
                        <div className="flex flex-col sm:flex-row gap-4 flex-1">
                            {/* Search */}
                            <div className="relative flex-1 max-w-sm">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    placeholder="Search warehouses..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                />
                            </div>

                            {/* Status Filter */}
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all min-w-32"
                            >
                                <option value="ALL">All Status</option>
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                            </select>
                        </div>

                        <button
                            onClick={openCreateForm}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center justify-center gap-2 transition-all font-medium shadow-sm hover:shadow-md"
                        >
                            <Plus className="w-5 h-5" />
                            Create Warehouse
                        </button>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-8 rounded-lg shadow-sm">
                        <div className="flex items-center">
                            <AlertCircle className="w-5 h-5 text-red-500 mr-3" />
                            <p className="text-red-700 font-medium">{error}</p>
                        </div>
                    </div>
                )}

                {/* Warehouses Table */}
                <div className="bg-white rounded-xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-700">#</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-700">Warehouse</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-700">Location</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-700">Manager</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-700">Staff</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-700">Status</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-700">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredWarehouses.map((warehouse, index) => (
                                    <tr key={warehouse.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-5 text-gray-600 font-medium text-sm">
                                            {index + 1}
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center space-x-4">
                                                <div className="w-11 h-11 bg-gradient-to-r from-blue-600 to-blue-400 text-white rounded-full flex items-center justify-center font-semibold text-lg">
                                                    <Warehouse className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-gray-900 text-base">{warehouse.name}</div>
                                                    <div className="text-sm text-gray-500 mt-0.5 flex items-center gap-1">
                                                        <MapPin className="w-3 h-3" />
                                                        {warehouse.location}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 text-gray-900">
                                            {warehouse.location}
                                        </td>
                                        <td className="px-6 py-5">
                                            {warehouse.manager ? (
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-9 h-9 bg-gradient-to-r from-purple-600 to-purple-400 text-white rounded-full flex items-center justify-center font-semibold text-sm">
                                                        {warehouse.manager.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-gray-900 text-sm">{warehouse.manager.name}</div>
                                                        <div className="text-xs text-gray-500">{warehouse.manager.role}</div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <span className="text-gray-400 italic text-sm">No manager</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-5">
                                            <button
                                                onClick={() => openAssignUsers(warehouse)}
                                                className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-full text-sm font-semibold transition-all"
                                            >
                                                <Users className="w-4 h-4" />
                                                {warehouse._count?.users || 0} Users
                                            </button>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                                                warehouse.status
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-red-100 text-red-800'
                                            }`}>
                                                {warehouse.status ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center space-x-2">
                                                <button
                                                    onClick={() => handleToggleStatus(warehouse.id)}
                                                    className={`p-2.5 rounded-lg transition-all ${
                                                        warehouse.status
                                                            ? 'text-yellow-600 hover:bg-yellow-100 hover:scale-105'
                                                            : 'text-green-600 hover:bg-green-100 hover:scale-105'
                                                    }`}
                                                    title={warehouse.status ? 'Deactivate warehouse' : 'Activate warehouse'}
                                                >
                                                    {warehouse.status ? <PowerOff className="w-4 h-4" /> : <Power className="w-4 h-4" />}
                                                </button>
                                                <button
                                                    onClick={() => openEditForm(warehouse)}
                                                    className="p-2.5 text-blue-600 hover:bg-blue-100 rounded-lg transition-all hover:scale-105"
                                                    title="Edit warehouse"
                                                >
                                                    <Edit3 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(warehouse.id)}
                                                    className="p-2.5 text-red-600 hover:bg-red-100 rounded-lg transition-all hover:scale-105"
                                                    title="Delete warehouse"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {filteredWarehouses.length === 0 && (
                            <div className="text-center py-16">
                                <Warehouse className="w-20 h-20 text-gray-400 mx-auto mb-6" />
                                <h3 className="text-xl font-semibold text-gray-900 mb-3">No warehouses found</h3>
                                <p className="text-gray-500 text-base">
                                    {searchTerm || statusFilter !== 'ALL'
                                        ? 'Try adjusting your search or filters'
                                        : 'Get started by creating your first warehouse'
                                    }
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Create/Edit Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl">
                        <form onSubmit={handleCreateOrUpdate} className="p-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-8">
                                {editingWarehouse ? 'Update Warehouse' : 'Create New Warehouse'}
                            </h2>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                                        Warehouse Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Enter warehouse name"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className={`w-full px-4 py-3 border ${formErrors.name ? 'border-red-500' : 'border-gray-300'} rounded-lg bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
                                    />
                                    {formErrors.name && (
                                        <p className="mt-2 text-sm text-red-600">{formErrors.name}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                                        Location <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Enter location"
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        className={`w-full px-4 py-3 border ${formErrors.location ? 'border-red-500' : 'border-gray-300'} rounded-lg bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
                                    />
                                    {formErrors.location && (
                                        <p className="mt-2 text-sm text-red-600">{formErrors.location}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                                        Manager <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={formData.managerId}
                                        onChange={(e) => setFormData({ ...formData, managerId: e.target.value })}
                                        className={`w-full px-4 py-3 border ${formErrors.managerId ? 'border-red-500' : 'border-gray-300'} rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
                                    >
                                        <option value="">Select a manager</option>
                                        {managers.map(manager => (
                                            <option key={manager.id} value={manager.id}>
                                                {manager.name} ({manager.role}) - {manager.email}
                                            </option>
                                        ))}
                                    </select>
                                    {formErrors.managerId && (
                                        <p className="mt-2 text-sm text-red-600">{formErrors.managerId}</p>
                                    )}
                                    {managers.length === 0 && (
                                        <p className="mt-2 text-sm text-amber-600">No active managers available. Please create a MANAGER or ADMIN first.</p>
                                    )}
                                </div>

                                <div className="flex gap-4 pt-6">
                                    <button
                                        type="button"
                                        onClick={() => setShowForm(false)}
                                        className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-all font-medium shadow-sm hover:shadow-md"
                                    >
                                        {editingWarehouse ? 'Update Warehouse' : 'Create Warehouse'}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Assign Users Modal */}
            {showAssignUsers && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
                        <div className="p-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">
                                Assign Users to {selectedWarehouse?.name}
                            </h2>
                            <p className="text-gray-600 mb-6">Select users to assign to this warehouse</p>

                            <div className="space-y-2 mb-6 max-h-96 overflow-y-auto">
                                {users.filter(u => u.role !== 'ADMIN' && u.role !== 'MANAGER').map(user => (
                                    <div
                                        key={user.id}
                                        onClick={() => toggleUserSelection(user.id)}
                                        className={`p-4 border rounded-lg cursor-pointer transition-all ${
                                            selectedUserIds.includes(user.id)
                                                ? 'border-blue-500 bg-blue-50'
                                                : 'border-gray-200 hover:border-blue-300'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-blue-400 text-white rounded-full flex items-center justify-center font-semibold">
                                                    {user.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-gray-900">{user.name}</div>
                                                    <div className="text-sm text-gray-500">{user.email}</div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                                    user.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' :
                                                    user.role === 'MANAGER' ? 'bg-blue-100 text-blue-800' :
                                                    'bg-gray-100 text-gray-800'
                                                }`}>
                                                    {user.role}
                                                </span>
                                                <input
                                                    type="checkbox"
                                                    checked={selectedUserIds.includes(user.id)}
                                                    onChange={() => {}}
                                                    className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {users.filter(u => u.role !== 'ADMIN' && u.role !== 'MANAGER').length === 0 && (
                                    <div className="text-center py-8 text-gray-500">
                                        No staff members available to assign
                                    </div>
                                )}
                            </div>

                            <div className="flex gap-4">
                                <button
                                    type="button"
                                    onClick={() => setShowAssignUsers(false)}
                                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleAssignUsers}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-all font-medium shadow-sm hover:shadow-md"
                                >
                                    Assign Users ({selectedUserIds.length})
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}