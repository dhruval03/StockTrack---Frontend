'use client'
import { useEffect, useState } from 'react'
import { Users, Plus, Edit3, Trash2, Power, PowerOff, Search, Filter, Moon, Sun } from 'lucide-react'
import {
    fetchAllUsers,
    createUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
} from '@/app/lib/userApi'
import { getAuth, logout } from '@/app/utils/auth'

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
    const [darkMode, setDarkMode] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role: 'STAFF',
        managerId: '',
        password: '',
    })

    useEffect(() => {
        const auth = getAuth()
        if (!auth?.token || auth?.user?.role !== 'ADMIN') {
            logout()
        } else {
            loadUsers()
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
        if (darkMode) {
            document.documentElement.classList.add('dark')
        } else {
            document.documentElement.classList.remove('dark')
        }
    }, [darkMode])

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

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this user?')) return
        try {
            await deleteUser(id)
            loadUsers()
        } catch (err) {
            setError(err.message)
        }
    }

    const openCreateForm = () => {
        setEditingUser(null)
        setFormData({ name: '', email: '', role: 'STAFF', managerId: '', password: '' })
        setShowForm(true)
    }

    const openEditForm = (user) => {
        setEditingUser(user)
        setFormData({
            name: user.name || '',
            email: user.email || '',
            role: user.role || 'STAFF',
            managerId: user.manager?.id || '',
            password: '',
        })
        setShowForm(true)
    }

    const handleCreateOrUpdate = async (data, editingUser) => {
        try {
            const submitData = {
                name: data.name,
                email: data.email,
                role: data.role,
                managerId: data.managerId ? parseInt(data.managerId) : undefined,
            }

            if (!editingUser) {
                submitData.password = data.password
                await createUser(submitData)
            } else {
                await updateUser(editingUser.id, submitData)
            }

            setShowForm(false)
            loadUsers()
        } catch (err) {
            setError(err.message)
        }
    }

    const handleToggleStatus = async (id) => {
        try {
            const user = users.find(u => u.id === id);
            if (!user) {
                alert('User not found.');
                return;
            }

            const newStatus = !user.status;
            await toggleUserStatus(id, newStatus);
            await loadUsers();
        } catch (error) {
            console.error('Status toggle failed:', error.message);
            alert('Failed to toggle user status.');
        }
    };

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
            <div className="min-h-screen bg-background transition-colors duration-300">
                <div className="flex items-center justify-center min-h-screen">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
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
                        <div className="inventory-card p-3 shadow-sm">
                            <Users className="w-7 h-7 text-primary" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-black">User Management</h1>
                            <p className="text-base text-secondary mt-1">Manage your team members and their permissions</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="inventory-card p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-secondary mb-1">Total Users</p>
                            <p className="text-3xl font-bold text-foreground">{users.length}</p>
                        </div>
                        <Users className="w-10 h-10 text-primary" />
                    </div>
                </div>
                <div className="inventory-card p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-secondary mb-1">Active Users</p>
                            <p className="text-3xl font-bold text-green-600">{users.filter(u => u.status).length}</p>
                        </div>
                        <Power className="w-10 h-10 text-green-600" />
                    </div>
                </div>
                <div className="inventory-card p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-secondary mb-1">Admins</p>
                            <p className="text-3xl font-bold text-purple-600">{users.filter(u => u.role === 'ADMIN').length}</p>
                        </div>
                        <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center">
                            <span className="text-purple-600 font-bold text-lg">A</span>
                        </div>
                    </div>
                </div>
                <div className="inventory-card p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-secondary mb-1">Managers</p>
                            <p className="text-3xl font-bold text-blue-600">{users.filter(u => u.role === 'MANAGER').length}</p>
                        </div>
                        <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                            <span className="text-blue-600 font-bold text-lg">M</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div className="inventory-card p-6 mb-8 shadow-sm">
                <div className="flex flex-col lg:flex-row gap-6 lg:items-center lg:justify-between">
                    <div className="flex flex-col sm:flex-row gap-4 flex-1">
                        {/* Search */}
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary w-5 h-5" />
                            <input
                                type="text"
                                placeholder="Search users..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-11 pr-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                            />
                        </div>

                        {/* Filters */}
                        <div className="flex gap-4">
                            <select
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value)}
                                className="px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all min-w-32"
                            >
                                <option value="ALL">All Roles</option>
                                <option value="ADMIN">Admin</option>
                                <option value="MANAGER">Manager</option>
                                <option value="STAFF">Staff</option>
                            </select>

                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all min-w-32"
                            >
                                <option value="ALL">All Status</option>
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                            </select>
                        </div>
                    </div>

                    <button
                        onClick={openCreateForm}
                        className="bg-primary hover:bg-accent text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-all font-medium shadow-sm hover:shadow-md"
                    >
                        <Plus className="w-5 h-5" />
                        Create User
                    </button>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="inventory-card p-4 mb-8 border-l-4 border-error bg-red-50 dark:bg-red-900/20 shadow-sm">
                    <p className="text-error font-medium">{error}</p>
                </div>
            )}

            {/* Users Table */}
            <div className="inventory-card overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="inventory-table-header">
                            <tr>
                                <th className="text-left px-6 py-5 font-semibold text-sm">#</th>
                                <th className="text-left px-6 py-5 font-semibold text-sm">User</th>
                                <th className="text-left px-6 py-5 font-semibold text-sm">Role</th>
                                <th className="text-left px-6 py-5 font-semibold text-sm">Manager</th>
                                <th className="text-left px-6 py-5 font-semibold text-sm">Status</th>
                                <th className="text-left px-6 py-5 font-semibold text-sm">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filteredUsers.map((user, index) => (
                                <tr key={user.id} className="hover:bg-muted/50 transition-colors">
                                    <td className="px-6 py-5 text-secondary font-medium text-sm">
                                        {index + 1}
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center space-x-4">
                                            <div className="w-11 h-11 bg-gradient-to-r from-primary to-accent text-white rounded-full flex items-center justify-center font-semibold text-lg">
                                                {user.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="font-semibold text-foreground text-base">{user.name}</div>
                                                <div className="text-sm text-secondary mt-0.5">{user.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${getRoleBadgeClass(user.role)}`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5 text-foreground">
                                        {user.manager ? user.manager.name : <span className="text-secondary italic">No manager</span>}
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                                            user.status
                                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                        }`}>
                                            {user.status ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center space-x-2">
                                            <button
                                                onClick={() => handleToggleStatus(user.id)}
                                                className={`p-2.5 rounded-lg transition-all ${
                                                    user.status
                                                        ? 'text-yellow-600 hover:bg-yellow-100 dark:hover:bg-yellow-900/20 hover:scale-105'
                                                        : 'text-green-600 hover:bg-green-100 dark:hover:bg-green-900/20 hover:scale-105'
                                                }`}
                                                title={user.status ? 'Deactivate user' : 'Activate user'}
                                            >
                                                {user.status ? <PowerOff className="w-4 h-4" /> : <Power className="w-4 h-4" />}
                                            </button>
                                            <button
                                                onClick={() => openEditForm(user)}
                                                className="p-2.5 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/20 rounded-lg transition-all hover:scale-105"
                                                title="Edit user"
                                            >
                                                <Edit3 className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(user.id)}
                                                className="p-2.5 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg transition-all hover:scale-105"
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
                            <Users className="w-20 h-20 text-secondary mx-auto mb-6" />
                            <h3 className="text-xl font-semibold text-foreground mb-3">No users found</h3>
                            <p className="text-secondary text-base">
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
                <div className="inventory-card w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl">
                    <div className="p-8">
                        <h2 className="text-2xl font-bold text-foreground mb-8">
                            {editingUser ? 'Update User' : 'Create New User'}
                        </h2>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-foreground mb-3">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    placeholder="Enter full name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-foreground mb-3">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    placeholder="Enter email address"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                    required
                                />
                            </div>

                            {!editingUser && (
                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Password
                                    </label>
                                    <input
                                        type="password"
                                        placeholder="Enter password"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                        required
                                    />
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-semibold text-foreground mb-3">
                                    Role
                                </label>
                                <select
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                    className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                >
                                    <option value="STAFF">Staff</option>
                                    <option value="MANAGER">Manager</option>
                                    <option value="ADMIN">Admin</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-foreground mb-3">
                                    Manager ID (Optional)
                                </label>
                                <input
                                    type="number"
                                    placeholder="Enter manager ID"
                                    value={formData.managerId}
                                    onChange={(e) => setFormData({ ...formData, managerId: e.target.value })}
                                    className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                />
                            </div>

                            <div className="flex gap-4 pt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="flex-1 px-6 py-3 border border-border text-foreground rounded-lg hover:bg-muted transition-all font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleCreateOrUpdate(formData, editingUser)}
                                    className="flex-1 bg-primary hover:bg-accent text-white px-6 py-3 rounded-lg transition-all font-medium shadow-sm hover:shadow-md"
                                >
                                    {editingUser ? 'Update User' : 'Create User'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}
    </div>
)
}