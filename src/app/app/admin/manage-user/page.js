'use client'
import { useEffect, useState } from 'react'
import { Users, Plus, Edit3, Trash2, Power, PowerOff, Search, Filter, AlertCircle } from 'lucide-react'
import {
    fetchAllUsers,
    createUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
} from '@/app/lib/userApi'
import { getAuth, logout } from '@/app/utils/auth'
import { fetchAllWarehouses } from '@/app/lib/warehouseApi'

export default function ManageUsersPage() {
    const [users, setUsers] = useState([])
    const [filteredUsers, setFilteredUsers] = useState([])
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [editingUser, setEditingUser] = useState(null)
    const [searchTerm, setSearchTerm] = useState('')
    const [roleFilter, setRoleFilter] = useState('ALL')
    const [statusFilter, setStatusFilter] = useState('ALL')
    const [warehouses, setWarehouses] = useState([])
    const [managers, setManagers] = useState([])
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role: 'STAFF',
        managerId: '',
        warehouseId: '',
        password: '',
    })
    const [formErrors, setFormErrors] = useState({})

    useEffect(() => {
        const auth = getAuth()
        if (!auth?.token || auth?.user?.role !== 'ADMIN') {
            logout()
        } else {
            loadUsers()
            loadWarehouses()
        }
    }, [])

    useEffect(() => {
        // Apply filters
        let filtered = users

        if (searchTerm) {
            filtered = filtered.filter(user =>
                user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.email.toLowerCase().includes(searchTerm.toLowerCase())
            )
        }

        if (roleFilter !== 'ALL') {
            filtered = filtered.filter(user => user.role === roleFilter)
        }

        if (statusFilter !== 'ALL') {
            filtered = filtered.filter(user =>
                statusFilter === 'ACTIVE' ? user.status : !user.status
            )
        }

        setFilteredUsers(filtered)
    }, [users, searchTerm, roleFilter, statusFilter])

    useEffect(() => {
        // Update managers list when users change (only ADMIN and MANAGER roles)
        const managerList = users.filter(user =>
            (user.role === 'ADMIN' || user.role === 'MANAGER') && user.status
        )
        setManagers(managerList)
    }, [users])

    const loadUsers = async () => {
        try {
            setLoading(true)
            const data = await fetchAllUsers()
            setUsers(data)
            setFilteredUsers(data)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const loadWarehouses = async () => {
        try {
            const data = await fetchAllWarehouses()
            setWarehouses(data)
        } catch (err) {
            console.error('Error loading warehouses:', err.message)
            setError('Failed to load warehouses')
        }
    }

    const validateForm = () => {
        const errors = {}

        if (!formData.name.trim()) {
            errors.name = 'Name is required'
        }

        if (!formData.email.trim()) {
            errors.email = 'Email is required'
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            errors.email = 'Email is invalid'
        }

        if (!editingUser && !formData.password) {
            errors.password = 'Password is required'
        } else if (!editingUser && formData.password.length < 6) {
            errors.password = 'Password must be at least 6 characters'
        }

        if (formData.role === 'STAFF' && !formData.managerId) {
            errors.managerId = 'Manager is required for STAFF role'
        }

        setFormErrors(errors)
        return Object.keys(errors).length === 0
    }

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this user?')) return
        try {
            await deleteUser(id)
            setError('')
            loadUsers()
        } catch (err) {
            setError(err.message)
        }
    }

    const openCreateForm = () => {
        setEditingUser(null)
        setFormData({
            name: '',
            email: '',
            role: 'STAFF',
            managerId: '',
            warehouseId: '',
            password: ''
        })
        setFormErrors({})
        setShowForm(true)
    }

    const openEditForm = (user) => {
        setEditingUser(user)
        setFormData({
            name: user.name || '',
            email: user.email || '',
            role: user.role || 'STAFF',
            managerId: user.manager?.id?.toString() || '',
            warehouseId: user.warehouse?.id?.toString() || '',
            password: '',
        })
        setFormErrors({})
        setShowForm(true)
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
                email: formData.email.trim(),
                role: formData.role,
                managerId: formData.managerId ? parseInt(formData.managerId) : undefined,
                warehouseId: formData.warehouseId ? parseInt(formData.warehouseId) : undefined,
            }

            if (!editingUser) {
                submitData.password = formData.password
                await createUser(submitData)
            } else {
                await updateUser(editingUser.id, submitData)
            }

            setShowForm(false)
            loadUsers()
        } catch (err) {
            setError(err.message || 'Operation failed')
        }
    }

    const handleToggleStatus = async (id) => {
        try {
            const user = users.find(u => u.id === id)
            if (!user) {
                setError('User not found')
                return
            }

            const newStatus = !user.status
            await toggleUserStatus(id, newStatus)
            setError('')
            await loadUsers()
        } catch (error) {
            console.error('Status toggle failed:', error.message)
            setError('Failed to toggle user status')
        }
    }

    const handleRoleChange = (newRole) => {
        setFormData({
            ...formData,
            role: newRole,
            // Clear managerId if not STAFF
            managerId: newRole === 'STAFF' ? formData.managerId : ''
        })
        // Clear manager error when role changes
        if (newRole !== 'STAFF') {
            setFormErrors({ ...formErrors, managerId: undefined })
        }
    }

    const getRoleBadgeClass = (role) => {
        switch (role) {
            case 'ADMIN':
                return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
            case 'MANAGER':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
            case 'STAFF':
                return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
        }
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
                                <Users className="w-7 h-7 text-blue-600" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
                                <p className="text-base text-gray-600 mt-1">Manage your team members and their permissions</p>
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
                                <p className="text-sm font-medium text-gray-600 mb-1">Total Users</p>
                                <p className="text-3xl font-bold text-gray-900">{users.length}</p>
                            </div>
                            <Users className="w-10 h-10 text-blue-600" />
                        </div>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Active Users</p>
                                <p className="text-3xl font-bold text-green-600">{users.filter(u => u.status).length}</p>
                            </div>
                            <Power className="w-10 h-10 text-green-600" />
                        </div>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Admins</p>
                                <p className="text-3xl font-bold text-purple-600">{users.filter(u => u.role === 'ADMIN').length}</p>
                            </div>
                            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                                <span className="text-purple-600 font-bold text-lg">A</span>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Managers</p>
                                <p className="text-3xl font-bold text-blue-600">{users.filter(u => u.role === 'MANAGER').length}</p>
                            </div>
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                <span className="text-blue-600 font-bold text-lg">M</span>
                            </div>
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
                                    placeholder="Search users..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                />
                            </div>

                            {/* Filters */}
                            <div className="flex gap-4">
                                <select
                                    value={roleFilter}
                                    onChange={(e) => setRoleFilter(e.target.value)}
                                    className="px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all min-w-32"
                                >
                                    <option value="ALL">All Roles</option>
                                    <option value="ADMIN">Admin</option>
                                    <option value="MANAGER">Manager</option>
                                    <option value="STAFF">Staff</option>
                                </select>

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
                        </div>

                        <button
                            onClick={openCreateForm}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center justify-center gap-2 transition-all font-medium shadow-sm hover:shadow-md"
                        >
                            <Plus className="w-5 h-5" />
                            Create User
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

                {/* Users Table */}
                <div className="bg-white rounded-xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-700">#</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-700">User</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-700">Role</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-700">Warehouse</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-700">Manager</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-700">Status</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-700">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredUsers.map((user, index) => (
                                    <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-5 text-gray-600 font-medium text-sm">
                                            {index + 1}
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center space-x-4">
                                                <div className="w-11 h-11 bg-gradient-to-r from-blue-600 to-blue-400 text-white rounded-full flex items-center justify-center font-semibold text-lg">
                                                    {user.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-gray-900 text-base">{user.name}</div>
                                                    <div className="text-sm text-gray-500 mt-0.5">{user.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${getRoleBadgeClass(user.role)}`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            {user.warehouse ? (
                                                <div className="flex items-center gap-2">
                                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                                                        {user.warehouse.name}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-gray-400 italic">No warehouse</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-5 text-gray-900">
                                            {user.warehouse?.manager ? (
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-purple-400 text-white rounded-full flex items-center justify-center font-semibold text-xs">
                                                        {user.warehouse.manager.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <span className="font-medium">{user.warehouse.manager.name}</span>
                                                </div>
                                            ) : (
                                                <span className="text-gray-400 italic">No manager</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${user.status
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-red-100 text-red-800'
                                                }`}>
                                                {user.status ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center space-x-2">
                                                <button
                                                    onClick={() => handleToggleStatus(user.id)}
                                                    className={`p-2.5 rounded-lg transition-all ${user.status
                                                        ? 'text-yellow-600 hover:bg-yellow-100 hover:scale-105'
                                                        : 'text-green-600 hover:bg-green-100 hover:scale-105'
                                                        }`}
                                                    title={user.status ? 'Deactivate user' : 'Activate user'}
                                                >
                                                    {user.status ? <PowerOff className="w-4 h-4" /> : <Power className="w-4 h-4" />}
                                                </button>
                                                <button
                                                    onClick={() => openEditForm(user)}
                                                    className="p-2.5 text-blue-600 hover:bg-blue-100 rounded-lg transition-all hover:scale-105"
                                                    title="Edit user"
                                                >
                                                    <Edit3 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(user.id)}
                                                    className="p-2.5 text-red-600 hover:bg-red-100 rounded-lg transition-all hover:scale-105"
                                                    title="Delete user"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {filteredUsers.length === 0 && (
                            <div className="text-center py-16">
                                <Users className="w-20 h-20 text-gray-400 mx-auto mb-6" />
                                <h3 className="text-xl font-semibold text-gray-900 mb-3">No users found</h3>
                                <p className="text-gray-500 text-base">
                                    {searchTerm || roleFilter !== 'ALL' || statusFilter !== 'ALL'
                                        ? 'Try adjusting your search or filters'
                                        : 'Get started by creating your first user'
                                    }
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal Form */}
            {showForm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl">
                        <form onSubmit={handleCreateOrUpdate} className="p-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-8">
                                {editingUser ? 'Update User' : 'Create New User'}
                            </h2>

                            <div className="space-y-6">
                                {/* Name */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                                        Full Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Enter full name"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className={`w-full px-4 py-3 border ${formErrors.name ? 'border-red-500' : 'border-gray-300'} rounded-lg bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
                                    />
                                    {formErrors.name && (
                                        <p className="mt-2 text-sm text-red-600">{formErrors.name}</p>
                                    )}
                                </div>

                                {/* Email */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                                        Email Address <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        placeholder="Enter email address"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className={`w-full px-4 py-3 border ${formErrors.email ? 'border-red-500' : 'border-gray-300'} rounded-lg bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
                                    />
                                    {formErrors.email && (
                                        <p className="mt-2 text-sm text-red-600">{formErrors.email}</p>
                                    )}
                                </div>

                                {/* Password (only for create) */}
                                {!editingUser && (
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                                            Password <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="password"
                                            placeholder="Enter password (min 6 characters)"
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                            className={`w-full px-4 py-3 border ${formErrors.password ? 'border-red-500' : 'border-gray-300'} rounded-lg bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
                                        />
                                        {formErrors.password && (
                                            <p className="mt-2 text-sm text-red-600">{formErrors.password}</p>
                                        )}
                                    </div>
                                )}

                                {/* Role */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                                        Role <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={formData.role}
                                        onChange={(e) => handleRoleChange(e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    >
                                        <option value="STAFF">Staff</option>
                                        <option value="MANAGER">Manager</option>
                                        <option value="ADMIN">Admin</option>
                                    </select>
                                </div>

                                {/* Manager (only for STAFF) */}
                                {formData.role === 'STAFF' && (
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
                                                    {manager.name} ({manager.role})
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
                                )}

                                {/* Warehouse */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                                        Warehouse (Optional)
                                    </label>
                                    <select
                                        value={formData.warehouseId}
                                        onChange={(e) => setFormData({ ...formData, warehouseId: e.target.value })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    >
                                        <option value="">No Warehouse</option>
                                        {warehouses.map(warehouse => (
                                            <option key={warehouse.id} value={warehouse.id}>
                                                {warehouse.name} - {warehouse.location}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Action Buttons */}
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
                                        {editingUser ? 'Update User' : 'Create User'}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}