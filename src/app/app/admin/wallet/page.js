'use client';
import React, { useState, useEffect } from 'react'
import { 
    Wallet, Plus, Edit3, Trash2, Search, Calendar, 
    TrendingDown, TrendingUp, DollarSign, Users, ShoppingCart, 
    Truck, Settings, Building, Loader2
} from 'lucide-react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function WalletPage() {
    const [expenses, setExpenses] = useState([])
    const [filteredExpenses, setFilteredExpenses] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [categoryFilter, setCategoryFilter] = useState('ALL')
    const [typeFilter, setTypeFilter] = useState('ALL')
    const [dateFilter, setDateFilter] = useState('ALL')
    const [showForm, setShowForm] = useState(false)
    const [editingExpense, setEditingExpense] = useState(null)
    const [submitting, setSubmitting] = useState(false)
    
    // Summary data
    const [summary, setSummary] = useState({
        totalIncome: 0,
        totalExpenses: 0,
        balance: 0,
        monthlyExpenses: 0
    })

    const [formData, setFormData] = useState({
        title: '',
        category: 'ORDERS',
        amount: '',
        type: 'EXPENSE',
        date: '',
        description: '',
        reference: ''
    })

    // Fetch expenses
    const fetchExpenses = async () => {
        try {
            setLoading(true)
            const token = localStorage.getItem('token')
            
            const params = new URLSearchParams()
            if (searchTerm) params.append('search', searchTerm)
            if (categoryFilter !== 'ALL') params.append('category', categoryFilter)
            if (typeFilter !== 'ALL') params.append('type', typeFilter)
            if (dateFilter !== 'ALL') params.append('dateFilter', dateFilter)

            const response = await fetch(`${API_URL}/expenses?${params}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            if (!response.ok) throw new Error('Failed to fetch expenses')

            const data = await response.json()
            setExpenses(data)
            setFilteredExpenses(data)
        } catch (err) {
            console.error('Fetch error:', err)
            alert('Failed to load transactions')
        } finally {
            setLoading(false)
        }
    }

    // Fetch summary
    const fetchSummary = async () => {
        try {
            const token = localStorage.getItem('token')
            const response = await fetch(`${API_URL}/expenses/summary`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            if (!response.ok) throw new Error('Failed to fetch summary')

            const data = await response.json()
            setSummary(data)
        } catch (err) {
            console.error('Summary error:', err)
        }
    }

    useEffect(() => {
        fetchExpenses()
        fetchSummary()
    }, [searchTerm, categoryFilter, typeFilter, dateFilter])

    const getCategoryIcon = (category) => {
        switch (category) {
            case 'ORDERS':
                return <ShoppingCart className="w-5 h-5" />
            case 'EMPLOYEE':
                return <Users className="w-5 h-5" />
            case 'UTILITIES':
                return <Building className="w-5 h-5" />
            case 'LOGISTICS':
                return <Truck className="w-5 h-5" />
            case 'MAINTENANCE':
                return <Settings className="w-5 h-5" />
            case 'MARKETING':
                return <TrendingUp className="w-5 h-5" />
            case 'REVENUE':
                return <DollarSign className="w-5 h-5" />
            default:
                return <DollarSign className="w-5 h-5" />
        }
    }

    const getCategoryColor = (category) => {
        switch (category) {
            case 'ORDERS':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
            case 'EMPLOYEE':
                return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
            case 'UTILITIES':
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
            case 'LOGISTICS':
                return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
            case 'MAINTENANCE':
                return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
            case 'MARKETING':
                return 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200'
            case 'REVENUE':
                return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200'
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
        }
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'COMPLETED':
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
            case 'PENDING':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
            case 'CANCELLED':
                return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
        }
    }

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this transaction?')) return

        try {
            const token = localStorage.getItem('token')
            const response = await fetch(`${API_URL}/expenses/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            if (!response.ok) throw new Error('Failed to delete')

            alert('Transaction deleted successfully')
            fetchExpenses()
            fetchSummary()
        } catch (err) {
            console.error('Delete error:', err)
            alert('Failed to delete transaction')
        }
    }

    const openCreateForm = () => {
        setEditingExpense(null)
        setFormData({
            title: '',
            category: 'ORDERS',
            amount: '',
            type: 'EXPENSE',
            date: new Date().toISOString().split('T')[0],
            description: '',
            reference: ''
        })
        setShowForm(true)
    }

    const openEditForm = (expense) => {
        setEditingExpense(expense)
        setFormData({
            title: expense.title,
            category: expense.category,
            amount: expense.amount.toString(),
            type: expense.type,
            date: new Date(expense.date).toISOString().split('T')[0],
            description: expense.description || '',
            reference: expense.reference
        })
        setShowForm(true)
    }

    const handleCreateOrUpdate = async () => {
        if (!formData.title || !formData.amount || !formData.date) {
            alert('Please fill in all required fields')
            return
        }

        try {
            setSubmitting(true)
            const token = localStorage.getItem('token')

            const url = editingExpense 
                ? `${API_URL}/expenses/${editingExpense.id}`
                : `${API_URL}/expenses`

            const method = editingExpense ? 'PUT' : 'POST'

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            })

            if (!response.ok) {
                const error = await response.json()
                throw new Error(error.message || 'Failed to save')
            }

            alert(`Transaction ${editingExpense ? 'updated' : 'created'} successfully`)
            setShowForm(false)
            fetchExpenses()
            fetchSummary()
        } catch (err) {
            console.error('Save error:', err)
            alert(err.message || 'Failed to save transaction')
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-600">Loading transactions...</p>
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
                                <Wallet className="w-7 h-7 text-blue-600" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Wallet</h1>
                                <p className="text-base text-gray-600 mt-1">Track all your business expenses and income</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Financial Summary */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Current Balance</p>
                                <p className={`text-3xl font-bold ${summary.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    ₹{Math.abs(summary.balance).toLocaleString()}
                                </p>
                                <div className="flex items-center mt-2">
                                    {summary.balance >= 0 ? (
                                        <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
                                    ) : (
                                        <TrendingDown className="w-4 h-4 text-red-600 mr-1" />
                                    )}
                                    <span className={`text-sm font-medium ${summary.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        {summary.balance >= 0 ? 'Profit' : 'Loss'}
                                    </span>
                                </div>
                            </div>
                            <Wallet className="w-10 h-10 text-blue-600" />
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Total Income</p>
                                <p className="text-3xl font-bold text-green-600">₹{summary.totalIncome.toLocaleString()}</p>
                                <div className="flex items-center mt-2">
                                    <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
                                    <span className="text-sm text-green-600 font-medium">Revenue</span>
                                </div>
                            </div>
                            <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                                <span className="text-green-600 font-bold text-lg">+</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Total Expenses</p>
                                <p className="text-3xl font-bold text-red-600">₹{summary.totalExpenses.toLocaleString()}</p>
                                <div className="flex items-center mt-2">
                                    <TrendingDown className="w-4 h-4 text-red-600 mr-1" />
                                    <span className="text-sm text-red-600 font-medium">Outgoing</span>
                                </div>
                            </div>
                            <div className="w-10 h-10 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center">
                                <span className="text-red-600 font-bold text-lg">-</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Monthly Expenses</p>
                                <p className="text-3xl font-bold text-orange-600">₹{summary.monthlyExpenses.toLocaleString()}</p>
                                <div className="flex items-center mt-2">
                                    <Calendar className="w-4 h-4 text-orange-600 mr-1" />
                                    <span className="text-sm text-orange-600 font-medium">This Month</span>
                                </div>
                            </div>
                            <Calendar className="w-10 h-10 text-orange-600" />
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
                                    placeholder="Search transactions..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                />
                            </div>

                            {/* Filters */}
                            <div className="flex gap-4">
                                <select
                                    value={categoryFilter}
                                    onChange={(e) => setCategoryFilter(e.target.value)}
                                    className="px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all min-w-32"
                                >
                                    <option value="ALL">All Categories</option>
                                    <option value="ORDERS">Orders</option>
                                    <option value="EMPLOYEE">Employee</option>
                                    <option value="UTILITIES">Utilities</option>
                                    <option value="LOGISTICS">Logistics</option>
                                    <option value="MAINTENANCE">Maintenance</option>
                                    <option value="MARKETING">Marketing</option>
                                    <option value="REVENUE">Revenue</option>
                                    <option value="OTHER">Other</option>
                                </select>

                                <select
                                    value={typeFilter}
                                    onChange={(e) => setTypeFilter(e.target.value)}
                                    className="px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all min-w-32"
                                >
                                    <option value="ALL">All Types</option>
                                    <option value="INCOME">Income</option>
                                    <option value="EXPENSE">Expense</option>
                                </select>

                                <select
                                    value={dateFilter}
                                    onChange={(e) => setDateFilter(e.target.value)}
                                    className="px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all min-w-32"
                                >
                                    <option value="ALL">All Time</option>
                                    <option value="TODAY">Today</option>
                                    <option value="WEEK">This Week</option>
                                    <option value="MONTH">This Month</option>
                                </select>
                            </div>
                        </div>

                        <button
                            onClick={openCreateForm}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-all font-medium shadow-sm hover:shadow-md"
                        >
                            <Plus className="w-5 h-5" />
                            Add Transaction
                        </button>
                    </div>
                </div>

                {/* Transactions Table */}
                <div className="bg-white rounded-xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-900">Transaction</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-900">Category</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-900">Amount</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-900">Date</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-900">Status</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-900">Reference</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-900">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredExpenses.map((expense) => (
                                    <tr key={expense.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-5">
                                            <div className="flex items-center space-x-4">
                                                <div className={`w-11 h-11 rounded-full flex items-center justify-center ${getCategoryColor(expense.category)}`}>
                                                    {getCategoryIcon(expense.category)}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-gray-900 text-base">{expense.title}</div>
                                                    <div className="text-sm text-gray-500 mt-0.5">{expense.description || 'No description'}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${getCategoryColor(expense.category)}`}>
                                                {expense.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className={`font-semibold text-lg ${expense.type === 'INCOME' ? 'text-green-600' : 'text-red-600'}`}>
                                                {expense.type === 'INCOME' ? '+' : '-'}₹{parseFloat(expense.amount).toLocaleString()}
                                            </div>
                                            <div className="text-sm text-gray-500">{expense.type.toLowerCase()}</div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="text-gray-900 font-medium">{new Date(expense.date).toLocaleDateString()}</div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(expense.status)}`}>
                                                {expense.status.toLowerCase()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="text-gray-600 font-mono text-sm">{expense.reference}</div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center space-x-2">
                                                <button
                                                    onClick={() => openEditForm(expense)}
                                                    className="p-2.5 text-blue-600 hover:bg-blue-100 rounded-lg transition-all hover:scale-105"
                                                    title="Edit transaction"
                                                >
                                                    <Edit3 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(expense.id)}
                                                    className="p-2.5 text-red-600 hover:bg-red-100 rounded-lg transition-all hover:scale-105"
                                                    title="Delete transaction"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {filteredExpenses.length === 0 && (
                            <div className="text-center py-16">
                                <Wallet className="w-20 h-20 text-gray-400 mx-auto mb-6" />
                                <h3 className="text-xl font-semibold text-gray-900 mb-3">No transactions found</h3>
                                <p className="text-gray-600 text-base">
                                    {searchTerm || categoryFilter !== 'ALL' || typeFilter !== 'ALL' || dateFilter !== 'ALL'
                                        ? 'Try adjusting your search or filters'
                                        : 'Get started by adding your first transaction'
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
                    <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
                        <div className="p-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-8">
                                {editingExpense ? 'Update Transaction' : 'Add New Transaction'}
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-gray-900 mb-3">
                                        Transaction Title *
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Enter transaction title"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-3">
                                        Category *
                                    </label>
                                    <select
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    >
                                        <option value="ORDERS">Orders</option>
                                        <option value="EMPLOYEE">Employee</option>
                                        <option value="UTILITIES">Utilities</option>
                                        <option value="LOGISTICS">Logistics</option>
                                        <option value="MAINTENANCE">Maintenance</option>
                                        <option value="MARKETING">Marketing</option>
                                        <option value="REVENUE">Revenue</option>
                                        <option value="OTHER">Other</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-3">
                                        Type *
                                    </label>
                                    <select
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    >
                                        <option value="EXPENSE">Expense</option>
                                        <option value="INCOME">Income</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-3">
                                        Amount (₹) *
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="Enter amount"
                                        value={formData.amount}
                                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                        required
                                        min="0"
                                        step="0.01"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-3">
                                        Date *
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-3">
                                        Reference (Optional)
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Auto-generated if empty"
                                        value={formData.reference}
                                        onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-gray-900 mb-3">
                                        Description
                                    </label>
                                    <textarea
                                        placeholder="Enter transaction description"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        rows={3}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4 pt-8">
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all font-medium"
                                    disabled={submitting}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={handleCreateOrUpdate}
                                    disabled={submitting}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-all font-medium shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                                    {submitting ? 'Saving...' : (editingExpense ? 'Update Transaction' : 'Add Transaction')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}