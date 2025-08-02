'use client'
import { useEffect, useState } from 'react'
import { Package, Plus, Edit3, Trash2, Search, Filter, AlertTriangle, CheckCircle } from 'lucide-react'

export default function ManageInventoryPage() {
    // Static inventory data
    const [inventory, setInventory] = useState([
        {
            id: 1,
            name: 'Wireless Headphones',
            sku: 'WH-001',
            category: 'Electronics',
            brand: 'Sony',
            quantity: 45,
            minStock: 10,
            maxStock: 100,
            unitPrice: 89.99,
            totalValue: 4049.55,
            supplier: 'Tech Distributors Inc',
            location: 'Warehouse A - Section 1',
            status: 'In Stock',
            lastUpdated: '2024-07-28'
        },
        {
            id: 2,
            name: 'Office Chair',
            sku: 'OC-002',
            category: 'Furniture',
            brand: 'Ergonomic Pro',
            quantity: 8,
            minStock: 5,
            maxStock: 25,
            unitPrice: 299.99,
            totalValue: 2399.92,
            supplier: 'Office Solutions Ltd',
            location: 'Warehouse B - Section 3',
            status: 'Low Stock',
            lastUpdated: '2024-07-30'
        },
        {
            id: 3,
            name: 'Smartphone Case',
            sku: 'SC-003',
            category: 'Accessories',
            brand: 'ProtectPro',
            quantity: 150,
            minStock: 20,
            maxStock: 200,
            unitPrice: 24.99,
            totalValue: 3748.50,
            supplier: 'Mobile Accessories Co',
            location: 'Warehouse A - Section 2',
            status: 'In Stock',
            lastUpdated: '2024-07-29'
        },
        {
            id: 4,
            name: 'Laptop Bag',
            sku: 'LB-004',
            category: 'Accessories',
            brand: 'TravelTech',
            quantity: 0,
            minStock: 10,
            maxStock: 50,
            unitPrice: 59.99,
            totalValue: 0,
            supplier: 'Bag Masters',
            location: 'Warehouse A - Section 3',
            status: 'Out of Stock',
            lastUpdated: '2024-07-25'
        },
        {
            id: 5,
            name: 'Bluetooth Speaker',
            sku: 'BS-005',
            category: 'Electronics',
            brand: 'SoundWave',
            quantity: 32,
            minStock: 15,
            maxStock: 80,
            unitPrice: 129.99,
            totalValue: 4159.68,
            supplier: 'Audio Equipment Ltd',
            location: 'Warehouse B - Section 1',
            status: 'In Stock',
            lastUpdated: '2024-07-31'
        },
        {
            id: 6,
            name: 'Desk Lamp',
            sku: 'DL-006',
            category: 'Furniture',
            brand: 'BrightLight',
            quantity: 3,
            minStock: 8,
            maxStock: 30,
            unitPrice: 79.99,
            totalValue: 239.97,
            supplier: 'Lighting Solutions',
            location: 'Warehouse B - Section 2',
            status: 'Low Stock',
            lastUpdated: '2024-07-26'
        }
    ])

    const [filteredInventory, setFilteredInventory] = useState([])
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [showForm, setShowForm] = useState(false)
    const [editingItem, setEditingItem] = useState(null)
    const [searchTerm, setSearchTerm] = useState('')
    const [categoryFilter, setCategoryFilter] = useState('ALL')
    const [statusFilter, setStatusFilter] = useState('ALL')
    const [formData, setFormData] = useState({
        name: '',
        sku: '',
        category: 'Electronics',
        brand: '',
        quantity: '',
        minStock: '',
        maxStock: '',
        unitPrice: '',
        supplier: '',
        location: '',
    })

    useEffect(() => {
        setFilteredInventory(inventory)
    }, [inventory])

    useEffect(() => {
        // Apply filters
        let filtered = inventory
        
        if (searchTerm) {
            filtered = filtered.filter(item => 
                item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.brand.toLowerCase().includes(searchTerm.toLowerCase())
            )
        }
        
        if (categoryFilter !== 'ALL') {
            filtered = filtered.filter(item => item.category === categoryFilter)
        }
        
        if (statusFilter !== 'ALL') {
            filtered = filtered.filter(item => item.status === statusFilter)
        }
        
        setFilteredInventory(filtered)
    }, [inventory, searchTerm, categoryFilter, statusFilter])

    const generateSKU = () => {
        const prefix = formData.category.substring(0, 2).toUpperCase()
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
        return `${prefix}-${random}`
    }

    const calculateTotalValue = (quantity, unitPrice) => {
        return (parseFloat(quantity) * parseFloat(unitPrice)).toFixed(2)
    }

    const getItemStatus = (quantity, minStock) => {
        if (quantity === 0) return 'Out of Stock'
        if (quantity <= minStock) return 'Low Stock'
        return 'In Stock'
    }

    const handleDelete = (id) => {
        if (!confirm('Are you sure you want to delete this inventory item?')) return
        try {
            setInventory(prev => prev.filter(item => item.id !== id))
        } catch (err) {
            setError('Failed to delete item')
        }
    }

    const openCreateForm = () => {
        setEditingItem(null)
        setFormData({
            name: '',
            sku: '',
            category: 'Electronics',
            brand: '',
            quantity: '',
            minStock: '',
            maxStock: '',
            unitPrice: '',
            supplier: '',
            location: '',
        })
        setShowForm(true)
    }

    const openEditForm = (item) => {
        setEditingItem(item)
        setFormData({
            name: item.name || '',
            sku: item.sku || '',
            category: item.category || 'Electronics',
            brand: item.brand || '',
            quantity: item.quantity.toString() || '',
            minStock: item.minStock.toString() || '',
            maxStock: item.maxStock.toString() || '',
            unitPrice: item.unitPrice.toString() || '',
            supplier: item.supplier || '',
            location: item.location || '',
        })
        setShowForm(true)
    }

    const handleCreateOrUpdate = (data, editingItem) => {
        try {
            const quantity = parseInt(data.quantity)
            const minStock = parseInt(data.minStock)
            const unitPrice = parseFloat(data.unitPrice)
            
            const itemData = {
                name: data.name,
                sku: data.sku || generateSKU(),
                category: data.category,
                brand: data.brand,
                quantity: quantity,
                minStock: minStock,
                maxStock: parseInt(data.maxStock),
                unitPrice: unitPrice,
                totalValue: parseFloat(calculateTotalValue(quantity, unitPrice)),
                supplier: data.supplier,
                location: data.location,
                status: getItemStatus(quantity, minStock),
                lastUpdated: new Date().toISOString().split('T')[0]
            }

            if (!editingItem) {
                const newItem = {
                    id: Math.max(...inventory.map(i => i.id)) + 1,
                    ...itemData
                }
                setInventory(prev => [...prev, newItem])
            } else {
                setInventory(prev => 
                    prev.map(item => 
                        item.id === editingItem.id 
                            ? { ...item, ...itemData }
                            : item
                    )
                )
            }

            setShowForm(false)
            setError('')
        } catch (err) {
            setError('Failed to save item')
        }
    }

    const getStatusBadgeClass = (status) => {
        switch (status) {
            case 'In Stock':
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
            case 'Low Stock':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
            case 'Out of Stock':
                return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
        }
    }

    const getCategoryBadgeClass = (category) => {
        switch (category) {
            case 'Electronics':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
            case 'Furniture':
                return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
            case 'Accessories':
                return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
        }
    }

    const totalInventoryValue = inventory.reduce((sum, item) => sum + item.totalValue, 0)
    const lowStockItems = inventory.filter(item => item.status === 'Low Stock').length
    const outOfStockItems = inventory.filter(item => item.status === 'Out of Stock').length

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
                                <Package className="w-7 h-7 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-black">Inventory Management</h1>
                                <p className="text-base text-secondary mt-1">Manage your products and stock levels</p>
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
                                <p className="text-sm font-medium text-secondary mb-1">Total Items</p>
                                <p className="text-3xl font-bold text-foreground">{inventory.length}</p>
                            </div>
                            <Package className="w-10 h-10 text-primary" />
                        </div>
                    </div>
                    <div className="inventory-card p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-secondary mb-1">Total Value</p>
                                <p className="text-3xl font-bold text-green-600">₹{totalInventoryValue.toFixed(2)}</p>
                            </div>
                            <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                                <span className="text-green-600 font-bold text-lg">₹</span>
                            </div>
                        </div>
                    </div>
                    <div className="inventory-card p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-secondary mb-1">Low Stock</p>
                                <p className="text-3xl font-bold text-yellow-600">{lowStockItems}</p>
                            </div>
                            <AlertTriangle className="w-10 h-10 text-yellow-600" />
                        </div>
                    </div>
                    <div className="inventory-card p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-secondary mb-1">Out of Stock</p>
                                <p className="text-3xl font-bold text-red-600">{outOfStockItems}</p>
                            </div>
                            <div className="w-10 h-10 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center">
                                <span className="text-red-600 font-bold text-lg">!</span>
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
                                    placeholder="Search items..."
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
                                    <option value="Electronics">Electronics</option>
                                    <option value="Furniture">Furniture</option>
                                    <option value="Accessories">Accessories</option>
                                </select>

                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all min-w-32"
                                >
                                    <option value="ALL">All Status</option>
                                    <option value="In Stock">In Stock</option>
                                    <option value="Low Stock">Low Stock</option>
                                    <option value="Out of Stock">Out of Stock</option>
                                </select>
                            </div>
                        </div>

                        <button
                            onClick={openCreateForm}
                            className="bg-primary hover:bg-accent text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-all font-medium shadow-sm hover:shadow-md"
                        >
                            <Plus className="w-5 h-5" />
                            Add Item
                        </button>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="inventory-card p-4 mb-8 border-l-4 border-error bg-red-50 dark:bg-red-900/20 shadow-sm">
                        <p className="text-error font-medium">{error}</p>
                    </div>
                )}

                {/* Inventory Table */}
                <div className="inventory-card overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="inventory-table-header">
                                <tr>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">#</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Item</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Category</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Quantity</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Price</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Total Value</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Status</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {filteredInventory.map((item, index) => (
                                    <tr key={item.id} className="hover:bg-muted/50 transition-colors">
                                        <td className="px-6 py-5 text-secondary font-medium text-sm">
                                            {index + 1}
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center space-x-4">
                                                <div className="w-11 h-11 bg-gradient-to-r from-primary to-accent text-white rounded-full flex items-center justify-center font-semibold text-lg">
                                                    {item.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-foreground text-base">{item.name}</div>
                                                    <div className="text-sm text-secondary mt-0.5">SKU: {item.sku}</div>
                                                    <div className="text-sm text-secondary">{item.brand}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${getCategoryBadgeClass(item.category)}`}>
                                                {item.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="text-foreground font-semibold">{item.quantity}</div>
                                            <div className="text-sm text-secondary">Min: {item.minStock}</div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="text-foreground font-semibold">₹{item.unitPrice}</div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="text-foreground font-semibold">₹{item.totalValue.toFixed(2)}</div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeClass(item.status)}`}>
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center space-x-2">
                                                <button
                                                    onClick={() => openEditForm(item)}
                                                    className="p-2.5 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/20 rounded-lg transition-all hover:scale-105"
                                                    title="Edit item"
                                                >
                                                    <Edit3 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(item.id)}
                                                    className="p-2.5 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg transition-all hover:scale-105"
                                                    title="Delete item"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {filteredInventory.length === 0 && (
                            <div className="text-center py-16">
                                <Package className="w-20 h-20 text-secondary mx-auto mb-6" />
                                <h3 className="text-xl font-semibold text-foreground mb-3">No inventory items found</h3>
                                <p className="text-secondary text-base">
                                    {searchTerm || categoryFilter !== 'ALL' || statusFilter !== 'ALL'
                                        ? 'Try adjusting your search or filters'
                                        : 'Get started by adding your first inventory item'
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
                                {editingItem ? 'Update Inventory Item' : 'Add New Inventory Item'}
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Item Name
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Enter item name"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        SKU
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Auto-generated if empty"
                                        value={formData.sku}
                                        onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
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
                                        <option value="Electronics">Electronics</option>
                                        <option value="Furniture">Furniture</option>
                                        <option value="Accessories">Accessories</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Brand
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Enter brand name"
                                        value={formData.brand}
                                        onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Quantity
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="Enter quantity"
                                        value={formData.quantity}
                                        onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                        required
                                        min="0"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Unit Price (₹)
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="Enter unit price"
                                        value={formData.unitPrice}
                                        onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                        required
                                        min="0"
                                        step="0.01"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Minimum Stock
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="Enter minimum stock level"
                                        value={formData.minStock}
                                        onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                        required
                                        min="0"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Maximum Stock
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="Enter maximum stock level"
                                        value={formData.maxStock}
                                        onChange={(e) => setFormData({ ...formData, maxStock: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                        required
                                        min="0"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Location
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Enter storage location"
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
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
                                    onClick={() => handleCreateOrUpdate(formData, editingItem)}
                                    className="flex-1 bg-primary hover:bg-accent text-white px-6 py-3 rounded-lg transition-all font-medium shadow-sm hover:shadow-md"
                                >
                                    {editingItem ? 'Update Item' : 'Add Item'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}