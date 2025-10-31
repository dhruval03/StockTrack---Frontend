'use client'
import { useEffect, useState } from 'react'
import { FolderOpen, Plus, Edit3, Trash2, Search, Power, PowerOff } from 'lucide-react'
import {
    fetchAllCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    toggleCategoryStatus
} from '@/app/lib/inventoryApi'
import { getAuth, logout } from '@/app/utils/auth'

export default function ManageCategoriesPage() {
    const [categories, setCategories] = useState([])
    const [filteredCategories, setFilteredCategories] = useState([])
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [editingCategory, setEditingCategory] = useState(null)
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('ALL')
    const [formData, setFormData] = useState({
        name: '',
        description: '',
    })

    useEffect(() => {
        const auth = getAuth()
        if (!auth?.token || auth?.user?.role !== 'ADMIN') {
            logout()
        } else {
            loadCategories()
        }
    }, [])

    useEffect(() => {
        let filtered = categories
        
        if (searchTerm) {
            filtered = filtered.filter(cat => 
                cat.name.toLowerCase().includes(searchTerm.toLowerCase())
            )
        }
        
        if (statusFilter !== 'ALL') {
            const isActive = statusFilter === 'ACTIVE'
            filtered = filtered.filter(cat => cat.status === isActive)
        }
        
        setFilteredCategories(filtered)
    }, [categories, searchTerm, statusFilter])

    const loadCategories = async () => {
        try {
            setLoading(true)
            const data = await fetchAllCategories()
            setCategories(data)
            setFilteredCategories(data)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this category?')) return
        try {
            await deleteCategory(id)
            loadCategories()
        } catch (err) {
            setError(err.message)
        }
    }

    const handleToggleStatus = async (id) => {
        try {
            const category = categories.find(c => c.id === id)
            if (!category) return
            
            const newStatus = !category.status
            await toggleCategoryStatus(id, newStatus)
            await loadCategories()
        } catch (error) {
            setError(error.message)
        }
    }

    const openCreateForm = () => {
        setEditingCategory(null)
        setFormData({ name: '', description: '' })
        setShowForm(true)
    }

    const openEditForm = (category) => {
        setEditingCategory(category)
        setFormData({
            name: category.name || '',
            description: category.description || '',
        })
        setShowForm(true)
    }

    const handleCreateOrUpdate = async (e) => {
        e.preventDefault()
        try {
            if (!editingCategory) {
                await createCategory(formData)
            } else {
                await updateCategory(editingCategory.id, formData)
            }
            setShowForm(false)
            loadCategories()
        } catch (err) {
            setError(err.message)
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
                                <FolderOpen className="w-7 h-7 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-black">Category Management</h1>
                                <p className="text-base text-secondary mt-1">Organize your inventory items by categories</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="inventory-card p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-secondary mb-1">Total Categories</p>
                                <p className="text-3xl font-bold text-foreground">{categories.length}</p>
                            </div>
                            <FolderOpen className="w-10 h-10 text-primary" />
                        </div>
                    </div>
                    <div className="inventory-card p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-secondary mb-1">Active Categories</p>
                                <p className="text-3xl font-bold text-green-600">{categories.filter(c => c.status).length}</p>
                            </div>
                            <Power className="w-10 h-10 text-green-600" />
                        </div>
                    </div>
                    <div className="inventory-card p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-secondary mb-1">Total Items</p>
                                <p className="text-3xl font-bold text-blue-600">
                                    {categories.reduce((sum, cat) => sum + (cat._count?.inventories || 0), 0)}
                                </p>
                            </div>
                            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                                <span className="text-blue-600 font-bold text-lg">#</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Controls */}
                <div className="inventory-card p-6 mb-8 shadow-sm">
                    <div className="flex flex-col lg:flex-row gap-6 lg:items-center lg:justify-between">
                        <div className="flex flex-col sm:flex-row gap-4 flex-1">
                            <div className="relative flex-1 max-w-sm">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary w-5 h-5" />
                                <input
                                    type="text"
                                    placeholder="Search categories..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-11 pr-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                />
                            </div>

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

                        <button
                            onClick={openCreateForm}
                            className="bg-primary hover:bg-accent text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-all font-medium shadow-sm hover:shadow-md"
                        >
                            <Plus className="w-5 h-5" />
                            Create Category
                        </button>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="inventory-card p-4 mb-8 border-l-4 border-error bg-red-50 dark:bg-red-900/20 shadow-sm">
                        <p className="text-error font-medium">{error}</p>
                    </div>
                )}

                {/* Categories Table */}
                <div className="inventory-card overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="inventory-table-header">
                                <tr>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">#</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Category</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Description</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Items Count</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Status</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {filteredCategories.map((category, index) => (
                                    <tr key={category.id} className="hover:bg-muted/50 transition-colors">
                                        <td className="px-6 py-5 text-secondary font-medium text-sm">
                                            {index + 1}
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center space-x-4">
                                                <div className="w-11 h-11 bg-gradient-to-r from-primary to-accent text-white rounded-full flex items-center justify-center font-semibold text-lg">
                                                    {category.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-foreground text-base">{category.name}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 text-foreground">
                                            {category.description || <span className="text-secondary italic">No description</span>}
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                                {category._count?.inventories || 0} items
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                                                category.status
                                                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                            }`}>
                                                {category.status ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center space-x-2">
                                                <button
                                                    onClick={() => handleToggleStatus(category.id)}
                                                    className={`p-2.5 rounded-lg transition-all ${
                                                        category.status
                                                            ? 'text-yellow-600 hover:bg-yellow-100 dark:hover:bg-yellow-900/20 hover:scale-105'
                                                            : 'text-green-600 hover:bg-green-100 dark:hover:bg-green-900/20 hover:scale-105'
                                                    }`}
                                                    title={category.status ? 'Deactivate category' : 'Activate category'}
                                                >
                                                    {category.status ? <PowerOff className="w-4 h-4" /> : <Power className="w-4 h-4" />}
                                                </button>
                                                <button
                                                    onClick={() => openEditForm(category)}
                                                    className="p-2.5 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/20 rounded-lg transition-all hover:scale-105"
                                                    title="Edit category"
                                                >
                                                    <Edit3 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(category.id)}
                                                    className="p-2.5 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg transition-all hover:scale-105"
                                                    title="Delete category"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {filteredCategories.length === 0 && (
                            <div className="text-center py-16">
                                <FolderOpen className="w-20 h-20 text-secondary mx-auto mb-6" />
                                <h3 className="text-xl font-semibold text-foreground mb-3">No categories found</h3>
                                <p className="text-secondary text-base">
                                    {searchTerm || statusFilter !== 'ALL'
                                        ? 'Try adjusting your search or filters'
                                        : 'Get started by creating your first category'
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
                                {editingCategory ? 'Update Category' : 'Create New Category'}
                            </h2>

                            <form onSubmit={handleCreateOrUpdate} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Category Name *
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Enter category name"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Description
                                    </label>
                                    <textarea
                                        placeholder="Enter category description (optional)"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                        rows="4"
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
                                        type="submit"
                                        className="flex-1 bg-primary hover:bg-accent text-white px-6 py-3 rounded-lg transition-all font-medium shadow-sm hover:shadow-md"
                                    >
                                        {editingCategory ? 'Update Category' : 'Create Category'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}