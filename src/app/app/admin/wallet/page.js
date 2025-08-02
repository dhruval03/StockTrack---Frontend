'use client';
import React, { useState, useEffect } from 'react'
import { 
    Wallet, Plus, Edit3, Trash2, Search, Filter, Calendar, 
    TrendingDown, TrendingUp, DollarSign, Users, ShoppingCart, 
    Truck, Settings, Building, Zap, Coffee, Car, Phone, Download
} from 'lucide-react'

export default function WalletPage() {
    // Sample expense data
    const [expenses, setExpenses] = useState([
        {
            id: 1,
            title: 'Office Supplies Order',
            category: 'Orders',
            amount: 15750.00,
            type: 'expense',
            date: '2024-08-01',
            description: 'Stationery and office equipment purchase',
            status: 'completed',
            reference: 'ORD-001'
        },
        {
            id: 2,
            title: 'Employee Salary - July',
            category: 'Employee',
            amount: 125000.00,
            type: 'expense',
            date: '2024-07-31',
            description: 'Monthly salary payment for warehouse staff',
            status: 'completed',
            reference: 'SAL-JUL-24'
        },
        {
            id: 3,
            title: 'Inventory Purchase',
            category: 'Orders',
            amount: 85000.00,
            type: 'expense',
            date: '2024-07-30',
            description: 'Electronics inventory from Tech Distributors',
            status: 'completed',
            reference: 'ORD-002'
        },
        {
            id: 4,
            title: 'Warehouse Rent',
            category: 'Utilities',
            amount: 45000.00,
            type: 'expense',
            date: '2024-07-29',
            description: 'Monthly warehouse rental payment',
            status: 'completed',
            reference: 'RENT-JUL-24'
        },
        {
            id: 5,
            title: 'Delivery Service',
            category: 'Logistics',
            amount: 8500.00,
            type: 'expense',
            date: '2024-07-28',
            description: 'Third-party delivery service charges',
            status: 'completed',
            reference: 'DEL-001'
        },
        {
            id: 6,
            title: 'Equipment Maintenance',
            category: 'Maintenance',
            amount: 12000.00,
            type: 'expense',
            date: '2024-07-27',
            description: 'Forklift and machinery maintenance',
            status: 'pending',
            reference: 'MAIN-001'
        },
        {
            id: 7,
            title: 'Marketing Campaign',
            category: 'Marketing',
            amount: 25000.00,
            type: 'expense',
            date: '2024-07-26',
            description: 'Digital advertising and promotional materials',
            status: 'completed',
            reference: 'MKT-001'
        },
        {
            id: 8,
            title: 'Product Sales Revenue',
            category: 'Revenue',
            amount: 150000.00,
            type: 'income',
            date: '2024-07-31',
            description: 'Monthly sales revenue',
            status: 'completed',
            reference: 'REV-JUL-24'
        }
    ])

    const [filteredExpenses, setFilteredExpenses] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
    const [categoryFilter, setCategoryFilter] = useState('ALL')
    const [typeFilter, setTypeFilter] = useState('ALL')
    const [dateFilter, setDateFilter] = useState('ALL')
    const [showForm, setShowForm] = useState(false)
    const [editingExpense, setEditingExpense] = useState(null)
    const [formData, setFormData] = useState({
        title: '',
        category: 'Orders',
        amount: '',
        type: 'expense',
        date: '',
        description: '',
        reference: ''
    })

    useEffect(() => {
        setFilteredExpenses(expenses)
    }, [expenses])

    useEffect(() => {
        let filtered = expenses

        if (searchTerm) {
            filtered = filtered.filter(expense => 
                expense.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                expense.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                expense.reference.toLowerCase().includes(searchTerm.toLowerCase())
            )
        }

        if (categoryFilter !== 'ALL') {
            filtered = filtered.filter(expense => expense.category === categoryFilter)
        }

        if (typeFilter !== 'ALL') {
            filtered = filtered.filter(expense => expense.type === typeFilter)
        }

        if (dateFilter !== 'ALL') {
            const today = new Date()
            filtered = filtered.filter(expense => {
                const expenseDate = new Date(expense.date)
                switch (dateFilter) {
                    case 'TODAY':
                        return expenseDate.toDateString() === today.toDateString()
                    case 'WEEK':
                        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
                        return expenseDate >= weekAgo
                    case 'MONTH':
                        return expenseDate.getMonth() === today.getMonth() && expenseDate.getFullYear() === today.getFullYear()
                    default:
                        return true
                }
            })
        }

        setFilteredExpenses(filtered)
    }, [expenses, searchTerm, categoryFilter, typeFilter, dateFilter])

    const getCategoryIcon = (category) => {
        switch (category) {
            case 'Orders':
                return <ShoppingCart className="w-5 h-5" />
            case 'Employee':
                return <Users className="w-5 h-5" />
            case 'Utilities':
                return <Building className="w-5 h-5" />
            case 'Logistics':
                return <Truck className="w-5 h-5" />
            case 'Maintenance':
                return <Settings className="w-5 h-5" />
            case 'Marketing':
                return <TrendingUp className="w-5 h-5" />
            case 'Revenue':
                return <DollarSign className="w-5 h-5" />
            default:
                return <DollarSign className="w-5 h-5" />
        }
    }

    const getCategoryColor = (category) => {
        switch (category) {
            case 'Orders':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
            case 'Employee':
                return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
            case 'Utilities':
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
            case 'Logistics':
                return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
            case 'Maintenance':
                return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
            case 'Marketing':
                return 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200'
            case 'Revenue':
                return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200'
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
        }
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed':
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
            case 'pending':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
            case 'cancelled':
                return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
        }
    }

    const totalIncome = expenses.filter(e => e.type === 'income').reduce((sum, e) => sum + e.amount, 0)
    const totalExpenses = expenses.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0)
    const balance = totalIncome - totalExpenses
    const monthlyExpenses = expenses.filter(e => {
        const expenseDate = new Date(e.date)
        const currentMonth = new Date().getMonth()
        return expenseDate.getMonth() === currentMonth && e.type === 'expense'
    }).reduce((sum, e) => sum + e.amount, 0)

    const handleDelete = (id) => {
        if (!confirm('Are you sure you want to delete this transaction?')) return
        setExpenses(prev => prev.filter(expense => expense.id !== id))
    }

    const openCreateForm = () => {
        setEditingExpense(null)
        setFormData({
            title: '',
            category: 'Orders',
            amount: '',
            type: 'expense',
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
            date: expense.date,
            description: expense.description,
            reference: expense.reference
        })
        setShowForm(true)
    }

    const handleCreateOrUpdate = () => {
        if (!formData.title || !formData.amount || !formData.date) return

        const transactionData = {
            title: formData.title,
            category: formData.category,
            amount: parseFloat(formData.amount),
            type: formData.type,
            date: formData.date,
            description: formData.description,
            status: 'completed',
            reference: formData.reference || `REF-${Date.now()}`
        }

        if (!editingExpense) {
            const newTransaction = {
                id: Math.max(...expenses.map(e => e.id)) + 1,
                ...transactionData
            }
            setExpenses(prev => [newTransaction, ...prev])
        } else {
            setExpenses(prev => 
                prev.map(expense => 
                    expense.id === editingExpense.id 
                        ? { ...expense, ...transactionData }
                        : expense
                )
            )
        }

        setShowForm(false)
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50">
            {/* Header */}
            <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="inventory-card p-3 shadow-sm">
                                <Wallet className="w-7 h-7 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-black">Wallet</h1>
                                <p className="text-base text-secondary mt-1">Track all your business expenses and income</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Financial Summary */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="inventory-card p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-secondary mb-1">Current Balance</p>
                                <p className={`text-3xl font-bold ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    ₹{Math.abs(balance).toLocaleString()}
                                </p>
                                <div className="flex items-center mt-2">
                                    {balance >= 0 ? (
                                        <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
                                    ) : (
                                        <TrendingDown className="w-4 h-4 text-red-600 mr-1" />
                                    )}
                                    <span className={`text-sm font-medium ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        {balance >= 0 ? 'Profit' : 'Loss'}
                                    </span>
                                </div>
                            </div>
                            <Wallet className="w-10 h-10 text-primary" />
                        </div>
                    </div>

                    <div className="inventory-card p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-secondary mb-1">Total Income</p>
                                <p className="text-3xl font-bold text-green-600">₹{totalIncome.toLocaleString()}</p>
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

                    <div className="inventory-card p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-secondary mb-1">Total Expenses</p>
                                <p className="text-3xl font-bold text-red-600">₹{totalExpenses.toLocaleString()}</p>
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

                    <div className="inventory-card p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-secondary mb-1">Monthly Expenses</p>
                                <p className="text-3xl font-bold text-orange-600">₹{monthlyExpenses.toLocaleString()}</p>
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
                <div className="inventory-card p-6 mb-8 shadow-sm">
                    <div className="flex flex-col lg:flex-row gap-6 lg:items-center lg:justify-between">
                        <div className="flex flex-col sm:flex-row gap-4 flex-1">
                            {/* Search */}
                            <div className="relative flex-1 max-w-sm">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary w-5 h-5" />
                                <input
                                    type="text"
                                    placeholder="Search transactions..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-11 pr-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                />
                            </div>

                            {/* Filters */}
                            <div className="flex gap-4">
                                <select
                                    value={categoryFilter}
                                    onChange={(e) => setCategoryFilter(e.target.value)}
                                    className="px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all min-w-32"
                                >
                                    <option value="ALL">All Categories</option>
                                    <option value="Orders">Orders</option>
                                    <option value="Employee">Employee</option>
                                    <option value="Utilities">Utilities</option>
                                    <option value="Logistics">Logistics</option>
                                    <option value="Maintenance">Maintenance</option>
                                    <option value="Marketing">Marketing</option>
                                    <option value="Revenue">Revenue</option>
                                </select>

                                <select
                                    value={typeFilter}
                                    onChange={(e) => setTypeFilter(e.target.value)}
                                    className="px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all min-w-32"
                                >
                                    <option value="ALL">All Types</option>
                                    <option value="income">Income</option>
                                    <option value="expense">Expense</option>
                                </select>

                                <select
                                    value={dateFilter}
                                    onChange={(e) => setDateFilter(e.target.value)}
                                    className="px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all min-w-32"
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
                            className="bg-primary hover:bg-accent text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-all font-medium shadow-sm hover:shadow-md"
                        >
                            <Plus className="w-5 h-5" />
                            Add Transaction
                        </button>
                    </div>
                </div>

                {/* Transactions Table */}
                <div className="inventory-card overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="inventory-table-header">
                                <tr>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Transaction</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Category</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Amount</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Date</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Status</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Reference</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {filteredExpenses.map((expense) => (
                                    <tr key={expense.id} className="hover:bg-muted/50 transition-colors">
                                        <td className="px-6 py-5">
                                            <div className="flex items-center space-x-4">
                                                <div className={`w-11 h-11 rounded-full flex items-center justify-center ${getCategoryColor(expense.category)}`}>
                                                    {getCategoryIcon(expense.category)}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-foreground text-base">{expense.title}</div>
                                                    <div className="text-sm text-secondary mt-0.5">{expense.description}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${getCategoryColor(expense.category)}`}>
                                                {expense.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className={`font-semibold text-lg ${expense.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                                                {expense.type === 'income' ? '+' : '-'}₹{expense.amount.toLocaleString()}
                                            </div>
                                            <div className="text-sm text-secondary">{expense.type}</div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="text-foreground font-medium">{new Date(expense.date).toLocaleDateString()}</div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(expense.status)}`}>
                                                {expense.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="text-secondary font-mono text-sm">{expense.reference}</div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center space-x-2">
                                                <button
                                                    onClick={() => openEditForm(expense)}
                                                    className="p-2.5 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/20 rounded-lg transition-all hover:scale-105"
                                                    title="Edit transaction"
                                                >
                                                    <Edit3 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(expense.id)}
                                                    className="p-2.5 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg transition-all hover:scale-105"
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
                                <Wallet className="w-20 h-20 text-secondary mx-auto mb-6" />
                                <h3 className="text-xl font-semibold text-foreground mb-3">No transactions found</h3>
                                <p className="text-secondary text-base">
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
                    <div className="inventory-card w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
                        <div className="p-8">
                            <h2 className="text-2xl font-bold text-foreground mb-8">
                                {editingExpense ? 'Update Transaction' : 'Add New Transaction'}
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Transaction Title
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Enter transaction title"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Category
                                    </label>
                                    <select
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                    >
                                        <option value="Orders">Orders</option>
                                        <option value="Employee">Employee</option>
                                        <option value="Utilities">Utilities</option>
                                        <option value="Logistics">Logistics</option>
                                        <option value="Maintenance">Maintenance</option>
                                        <option value="Marketing">Marketing</option>
                                        <option value="Revenue">Revenue</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Type
                                    </label>
                                    <select
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                    >
                                        <option value="expense">Expense</option>
                                        <option value="income">Income</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Amount (₹)
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="Enter amount"
                                        value={formData.amount}
                                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                        required
                                        min="0"
                                        step="0.01"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Date
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Reference
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Auto-generated if empty"
                                        value={formData.reference}
                                        onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Description
                                    </label>
                                    <textarea
                                        placeholder="Enter transaction description"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        rows={3}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4 pt-8">
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="flex-1 px-6 py-3 border border-border text-foreground rounded-lg hover:bg-muted transition-all font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={handleCreateOrUpdate}
                                    className="flex-1 bg-primary hover:bg-accent text-white px-6 py-3 rounded-lg transition-all font-medium shadow-sm hover:shadow-md"
                                >
                                    {editingExpense ? 'Update Transaction' : 'Add Transaction'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}