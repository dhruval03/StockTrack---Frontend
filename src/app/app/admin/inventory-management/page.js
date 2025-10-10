'use client'
import { useEffect, useState } from 'react'
import { Package, Plus, Edit3, Trash2, Search, AlertTriangle, Warehouse as WarehouseIcon, TrendingUp, PackagePlus, ArrowRight, DollarSign } from 'lucide-react'
import { toast } from 'sonner'
import {
    fetchAllInventories,
    createInventory,
    updateInventory,
    deleteInventory,
    fetchAllCategories,
    assignInventoryToWarehouse,
    adjustInventoryQuantity
} from '@/app/lib/inventoryApi'
import { fetchAllWarehouses } from '@/app/lib/warehouseApi'
import { getAuth, logout } from '@/app/utils/auth'
 
export default function MergedInventoryPage() {
    const [inventory, setInventory] = useState([])
    const [filteredInventory, setFilteredInventory] = useState([])
    const [categories, setCategories] = useState([])
    const [warehouses, setWarehouses] = useState([])
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState('manage')
    
    const [showItemForm, setShowItemForm] = useState(false)
    const [showAssignForm, setShowAssignForm] = useState(false)
    const [showAdjustForm, setShowAdjustForm] = useState(false)
    const [editingItem, setEditingItem] = useState(null)
    
    const [searchTerm, setSearchTerm] = useState('')
    const [categoryFilter, setCategoryFilter] = useState('ALL')
    const [statusFilter, setStatusFilter] = useState('ALL')
    
    const [itemFormData, setItemFormData] = useState({
        name: '',
        sku: '',
        description: '',
        categoryId: '',
        unit: 'pcs',
        minStock: '',
        purchasePrice: '',
        sellingPrice: '',
        currency: 'INR',
    })

    const [assignFormData, setAssignFormData] = useState({
        inventoryId: '',
        warehouseId: '',
        quantity: '',
    })

    const [adjustFormData, setAdjustFormData] = useState({
        inventoryId: '',
        warehouseId: '',
        quantity: '',
        remarks: '',
    })

    useEffect(() => {
        const auth = getAuth()
        if (!auth?.token || auth?.user?.role !== 'ADMIN') {
            logout()
        } else {
            loadData()
        }
    }, [])

    useEffect(() => {
        let filtered = inventory
        
        if (searchTerm) {
            filtered = filtered.filter(item => 
                item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.sku.toLowerCase().includes(searchTerm.toLowerCase())
            )
        }
        
        if (categoryFilter !== 'ALL') {
            filtered = filtered.filter(item => item.category?.id === parseInt(categoryFilter))
        }
        
        if (statusFilter !== 'ALL') {
            const isActive = statusFilter === 'ACTIVE'
            filtered = filtered.filter(item => item.status === isActive)
        }
        
        setFilteredInventory(filtered)
    }, [inventory, searchTerm, categoryFilter, statusFilter])

    const loadData = async () => {
        try {
            setLoading(true)
            const [inventoryData, categoriesData, warehousesData] = await Promise.all([
                fetchAllInventories(),
                fetchAllCategories(),
                fetchAllWarehouses()
            ])
            setInventory(inventoryData)
            setFilteredInventory(inventoryData)
            setCategories(categoriesData.filter(c => c.status))
            setWarehouses(warehousesData.filter(w => w.status))
        } catch (err) {
            toast.error(err.message || 'Failed to load data')
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteItem = async (id) => {
        if (!confirm('Are you sure you want to delete this inventory item?')) return
        try {
            await deleteInventory(id)
            toast.success('Item deleted successfully!')
            loadData()
        } catch (err) {
            toast.error(err.message || 'Failed to delete item')
        }
    }

    const openCreateItemForm = () => {
        setEditingItem(null)
        setItemFormData({
            name: '',
            sku: '',
            description: '',
            categoryId: '',
            unit: 'pcs',
            minStock: '',
            purchasePrice: '',
            sellingPrice: '',
            currency: 'INR',
        })
        setShowItemForm(true)
    }

    const openEditItemForm = (item) => {
        setEditingItem(item)
        setItemFormData({
            name: item.name || '',
            sku: item.sku || '',
            description: item.description || '',
            categoryId: item.category?.id?.toString() || '',
            unit: item.unit || 'pcs',
            minStock: item.minStock?.toString() || '',
            purchasePrice: item.purchasePrice?.toString() || '',
            sellingPrice: item.sellingPrice?.toString() || '',
            currency: item.currency || 'INR',
        })
        setShowItemForm(true)
    }

    const openAssignForm = () => {
        setAssignFormData({ inventoryId: '', warehouseId: '', quantity: '' })
        setShowAssignForm(true)
    }

    const openAdjustForm = () => {
        setAdjustFormData({ inventoryId: '', warehouseId: '', quantity: '', remarks: '' })
        setShowAdjustForm(true)
    }

    const handleCreateOrUpdateItem = async (e) => {
        e.preventDefault()
        try {
            const submitData = {
                name: itemFormData.name,
                sku: itemFormData.sku,
                description: itemFormData.description,
                categoryId: parseInt(itemFormData.categoryId),
                unit: itemFormData.unit,
                minStock: parseInt(itemFormData.minStock) || 0,
                purchasePrice: parseFloat(itemFormData.purchasePrice) || 0,
                sellingPrice: parseFloat(itemFormData.sellingPrice) || 0,
                currency: itemFormData.currency,
            }

            if (!editingItem) {
                await createInventory(submitData)
                toast.success('Inventory item created successfully!')
            } else {
                await updateInventory(editingItem.id, submitData)
                toast.success('Inventory item updated successfully!')
            }

            setShowItemForm(false)
            loadData()
        } catch (err) {
            toast.error(err.message || 'Failed to save item')
        }
    }

    const handleAssignStock = async (e) => {
        e.preventDefault()
        try {
            await assignInventoryToWarehouse({
                inventoryId: parseInt(assignFormData.inventoryId),
                warehouseId: parseInt(assignFormData.warehouseId),
                quantity: parseInt(assignFormData.quantity)
            })
            
            toast.success('Stock assigned successfully!')
            setShowAssignForm(false)
            loadData()
        } catch (err) {
            toast.error(err.message || 'Failed to assign stock')
        }
    }

    const handleAdjustStock = async (e) => {
        e.preventDefault()
        try {
            await adjustInventoryQuantity({
                inventoryId: parseInt(adjustFormData.inventoryId),
                warehouseId: parseInt(adjustFormData.warehouseId),
                quantity: parseInt(adjustFormData.quantity),
                remarks: adjustFormData.remarks
            })
            
            toast.success('Stock adjusted successfully!')
            setShowAdjustForm(false)
            loadData()
        } catch (err) {
            toast.error(err.message || 'Failed to adjust stock')
        }
    }

    const getStockStatus = (item) => {
        if (item.totalQuantity === 0) return { text: 'Out of Stock', class: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' }
        if (item.totalQuantity <= item.minStock) return { text: 'Low Stock', class: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' }
        return { text: 'In Stock', class: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' }
    }

    const getCategoryBadgeClass = (categoryName) => {
        const colors = [
            'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
            'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
            'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
            'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
            'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
        ]
        const hash = categoryName?.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) || 0
        return colors[hash % colors.length]
    }

    const getWarehouseStock = (item, warehouseId) => {
        const wh = item.warehouseInventories?.find(wi => wi.warehouse.id === warehouseId)
        return wh?.quantity || 0
    }

    const totalItems = inventory.length
    const lowStockItems = inventory.filter(item => item.totalQuantity <= item.minStock && item.totalQuantity > 0).length
    const outOfStockItems = inventory.filter(item => item.totalQuantity === 0).length
    const activeItems = inventory.filter(item => item.status).length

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
            <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="inventory-card p-3 shadow-sm">
                                <Package className="w-7 h-7 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-black">Inventory Management</h1>
                                <p className="text-base text-secondary mt-1">Manage products and stock levels</p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 flex gap-2">
                        <button
                            onClick={() => setActiveTab('manage')}
                            className={`px-6 py-3 rounded-lg font-medium transition-all ${
                                activeTab === 'manage'
                                    ? 'bg-primary text-white shadow-sm'
                                    : 'bg-white/50 text-secondary hover:bg-white/80'
                            }`}
                        >
                            <div className="flex items-center gap-2">
                                <Package className="w-4 h-4" />
                                Manage Items
                            </div>
                        </button>
                        <button
                            onClick={() => setActiveTab('stock')}
                            className={`px-6 py-3 rounded-lg font-medium transition-all ${
                                activeTab === 'stock'
                                    ? 'bg-primary text-white shadow-sm'
                                    : 'bg-white/50 text-secondary hover:bg-white/80'
                            }`}
                        >
                            <div className="flex items-center gap-2">
                                <PackagePlus className="w-4 h-4" />
                                Stock Assignment
                            </div>
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="inventory-card p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-secondary mb-1">Total Items</p>
                                <p className="text-3xl font-bold text-foreground">{totalItems}</p>
                            </div>
                            <Package className="w-10 h-10 text-primary" />
                        </div>
                    </div>
                    <div className="inventory-card p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-secondary mb-1">Active Items</p>
                                <p className="text-3xl font-bold text-green-600">{activeItems}</p>
                            </div>
                            <TrendingUp className="w-10 h-10 text-green-600" />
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

                {activeTab === 'manage' && (
                    <>
                        <div className="inventory-card p-6 mb-8 shadow-sm">
                            <div className="flex flex-col lg:flex-row gap-6 lg:items-center lg:justify-between">
                                <div className="flex flex-col sm:flex-row gap-4 flex-1">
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

                                    <div className="flex gap-4">
                                        <select
                                            value={categoryFilter}
                                            onChange={(e) => setCategoryFilter(e.target.value)}
                                            className="px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all min-w-32"
                                        >
                                            <option value="ALL">All Categories</option>
                                            {categories.map(cat => (
                                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                                            ))}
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
                                    onClick={openCreateItemForm}
                                    className="bg-primary hover:bg-accent text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-all font-medium shadow-sm hover:shadow-md"
                                >
                                    <Plus className="w-5 h-5" />
                                    Add Item
                                </button>
                            </div>
                        </div>

                        <div className="inventory-card overflow-hidden shadow-sm">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="inventory-table-header">
                                        <tr>
                                            <th className="text-left px-6 py-5 font-semibold text-sm">#</th>
                                            <th className="text-left px-6 py-5 font-semibold text-sm">Item</th>
                                            <th className="text-left px-6 py-5 font-semibold text-sm">Category</th>
                                            <th className="text-left px-6 py-5 font-semibold text-sm">Pricing</th>
                                            <th className="text-left px-6 py-5 font-semibold text-sm">Total Stock</th>
                                            <th className="text-left px-6 py-5 font-semibold text-sm">Warehouses</th>
                                            <th className="text-left px-6 py-5 font-semibold text-sm">Status</th>
                                            <th className="text-left px-6 py-5 font-semibold text-sm">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {filteredInventory.map((item, index) => {
                                            const stockStatus = getStockStatus(item)
                                            return (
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
                                                                <div className="text-xs text-secondary">{item.unit}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${getCategoryBadgeClass(item.category?.name)}`}>
                                                            {item.category?.name || 'N/A'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        <div className="space-y-1">
                                                            <div className="text-sm text-secondary">Purchase: ₹{parseFloat(item.purchasePrice || 0).toFixed(2)}</div>
                                                            <div className="text-sm font-semibold text-green-600">Selling: ₹{parseFloat(item.sellingPrice || 0).toFixed(2)}</div>
                                                            <div className="text-xs text-blue-600">
                                                                Margin: {item.profitMargin || '0.00'}%
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        <div className="text-foreground font-semibold">{item.totalQuantity || 0}</div>
                                                        <div className="text-sm text-secondary">Min: {item.minStock}</div>
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        <div className="flex items-center gap-1">
                                                            <WarehouseIcon className="w-4 h-4 text-secondary" />
                                                            <span className="text-foreground font-medium">
                                                                {item.warehouseInventories?.length || 0}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${stockStatus.class}`}>
                                                            {stockStatus.text}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        <div className="flex items-center space-x-2">
                                                            <button
                                                                onClick={() => openEditItemForm(item)}
                                                                className="p-2.5 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/20 rounded-lg transition-all hover:scale-105"
                                                                title="Edit item"
                                                            >
                                                                <Edit3 className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteItem(item.id)}
                                                                className="p-2.5 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg transition-all hover:scale-105"
                                                                title="Delete item"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )
                                        })}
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
                    </>
                )}

                {activeTab === 'stock' && (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                            <button
                                onClick={openAssignForm}
                                className="inventory-card p-6 shadow-sm hover:shadow-md transition-all cursor-pointer border-2 border-transparent hover:border-primary"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="text-left">
                                        <h3 className="text-xl font-bold text-foreground mb-2">Assign Stock to Warehouse</h3>
                                        <p className="text-secondary">Add new stock or increase existing stock in a warehouse</p>
                                    </div>
                                    <Plus className="w-12 h-12 text-primary" />
                                </div>
                            </button>

                            <button
                                onClick={openAdjustForm}
                                className="inventory-card p-6 shadow-sm hover:shadow-md transition-all cursor-pointer border-2 border-transparent hover:border-blue-600"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="text-left">
                                        <h3 className="text-xl font-bold text-foreground mb-2">Adjust Stock Quantity</h3>
                                        <p className="text-secondary">Increase or decrease stock for corrections</p>
                                    </div>
                                    <ArrowRight className="w-12 h-12 text-blue-600" />
                                </div>
                            </button>
                        </div>

                        <div className="inventory-card p-6 mb-8 shadow-sm">
                            <div className="relative max-w-md">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary w-5 h-5" />
                                <input
                                    type="text"
                                    placeholder="Search inventory items..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-11 pr-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                />
                            </div>
                        </div>

                        <div className="inventory-card overflow-hidden shadow-sm">
                            <div className="p-6 border-b border-border">
                                <h2 className="text-xl font-bold text-foreground">Current Stock Levels</h2>
                                <p className="text-secondary mt-1">Overview of inventory across all warehouses</p>
                            </div>
                            
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="inventory-table-header">
                                        <tr>
                                            <th className="text-left px-6 py-5 font-semibold text-sm">Item</th>
                                            {warehouses.map(wh => (
                                                <th key={wh.id} className="text-center px-6 py-5 font-semibold text-sm">
                                                    {wh.name}
                                                </th>
                                            ))}
                                            <th className="text-center px-6 py-5 font-semibold text-sm">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {filteredInventory.map((item) => (
                                            <tr key={item.id} className="hover:bg-muted/50 transition-colors">
                                                <td className="px-6 py-5">
                                                    <div className="flex items-center space-x-3">
                                                        <div className="w-10 h-10 bg-gradient-to-r from-primary to-accent text-white rounded-full flex items-center justify-center font-semibold">
                                                            {item.name.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <div className="font-semibold text-foreground">{item.name}</div>
                                                            <div className="text-sm text-secondary">SKU: {item.sku}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                {warehouses.map(wh => {
                                                    const stock = getWarehouseStock(item, wh.id)
                                                    return (
                                                        <td key={wh.id} className="px-6 py-5 text-center">
                                                            <span className={`inline-flex items-center justify-center min-w-16 px-3 py-1 rounded-full text-sm font-semibold ${
                                                                stock === 0 
                                                                    ? 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
                                                                    : stock <= item.minStock
                                                                    ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                                                    : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                                            }`}>
                                                                {stock}
                                                            </span>
                                                        </td>
                                                    )
                                                })}
                                                <td className="px-6 py-5 text-center">
                                                    <span className="inline-flex items-center justify-center min-w-16 px-4 py-2 rounded-full text-sm font-bold bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                                        {item.totalQuantity || 0}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                {filteredInventory.length === 0 && (
                                    <div className="text-center py-16">
                                        <PackagePlus className="w-20 h-20 text-secondary mx-auto mb-6" />
                                        <h3 className="text-xl font-semibold text-foreground mb-3">No inventory items found</h3>
                                        <p className="text-secondary text-base">
                                            {searchTerm ? 'Try adjusting your search' : 'Add inventory items first'}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>

            {showItemForm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="inventory-card w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
                        <div className="p-8">
                            <h2 className="text-2xl font-bold text-foreground mb-8">
                                {editingItem ? 'Update Inventory Item' : 'Add New Inventory Item'}
                            </h2>

                            <form onSubmit={handleCreateOrUpdateItem} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-semibold text-foreground mb-3">
                                            Item Name *
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Enter item name"
                                            value={itemFormData.name}
                                            onChange={(e) => setItemFormData({ ...itemFormData, name: e.target.value })}
                                            className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-foreground mb-3">
                                            SKU *
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Enter SKU code"
                                            value={itemFormData.sku}
                                            onChange={(e) => setItemFormData({ ...itemFormData, sku: e.target.value })}
                                            className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-foreground mb-3">
                                            Category *
                                        </label>
                                        <select
                                            value={itemFormData.categoryId}
                                            onChange={(e) => setItemFormData({ ...itemFormData, categoryId: e.target.value })}
                                            className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                            required
                                        >
                                            <option value="">Select Category</option>
                                            {categories.map(cat => (
                                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-foreground mb-3">
                                            Unit *
                                        </label>
                                        <select
                                            value={itemFormData.unit}
                                            onChange={(e) => setItemFormData({ ...itemFormData, unit: e.target.value })}
                                            className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                            required
                                        >
                                            <option value="pcs">Pieces (pcs)</option>
                                            <option value="kg">Kilogram (kg)</option>
                                            <option value="liter">Liter</option>
                                            <option value="box">Box</option>
                                            <option value="meter">Meter</option>
                                            <option value="dozen">Dozen</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-foreground mb-3">
                                            Minimum Stock Level *
                                        </label>
                                        <input
                                            type="number"
                                            placeholder="Enter minimum stock"
                                            value={itemFormData.minStock}
                                            onChange={(e) => setItemFormData({ ...itemFormData, minStock: e.target.value })}
                                            className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                            required
                                            min="0"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-foreground mb-3">
                                            Purchase Price (₹) *
                                        </label>
                                        <div className="relative">
                                            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary w-5 h-5" />
                                            <input
                                                type="number"
                                                step="0.01"
                                                placeholder="0.00"
                                                value={itemFormData.purchasePrice}
                                                onChange={(e) => setItemFormData({ ...itemFormData, purchasePrice: e.target.value })}
                                                className="w-full pl-11 pr-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                                required
                                                min="0"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-foreground mb-3">
                                            Selling Price (₹) *
                                        </label>
                                        <div className="relative">
                                            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary w-5 h-5" />
                                            <input
                                                type="number"
                                                step="0.01"
                                                placeholder="0.00"
                                                value={itemFormData.sellingPrice}
                                                onChange={(e) => setItemFormData({ ...itemFormData, sellingPrice: e.target.value })}
                                                className="w-full pl-11 pr-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                                required
                                                min="0"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-foreground mb-3">
                                            Currency
                                        </label>
                                        <select
                                            value={itemFormData.currency}
                                            onChange={(e) => setItemFormData({ ...itemFormData, currency: e.target.value })}
                                            className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                        >
                                            <option value="INR">INR (₹)</option>
                                            <option value="USD">USD ($)</option>
                                            <option value="EUR">EUR (€)</option>
                                        </select>
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-semibold text-foreground mb-3">
                                            Description
                                        </label>
                                        <textarea
                                            placeholder="Enter item description (optional)"
                                            value={itemFormData.description}
                                            onChange={(e) => setItemFormData({ ...itemFormData, description: e.target.value })}
                                            className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                            rows="3"
                                        />
                                    </div>
                                </div>

                                {itemFormData.purchasePrice && itemFormData.sellingPrice && (
                                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                                        <div className="flex items-center gap-2 mb-2">
                                            <DollarSign className="w-5 h-5 text-blue-600" />
                                            <span className="font-semibold text-blue-900 dark:text-blue-100">Price Summary</span>
                                        </div>
                                        <div className="grid grid-cols-3 gap-4 text-sm">
                                            <div>
                                                <p className="text-secondary">Purchase Price</p>
                                                <p className="font-bold text-foreground">₹{parseFloat(itemFormData.purchasePrice || 0).toFixed(2)}</p>
                                            </div>
                                            <div>
                                                <p className="text-secondary">Selling Price</p>
                                                <p className="font-bold text-green-600">₹{parseFloat(itemFormData.sellingPrice || 0).toFixed(2)}</p>
                                            </div>
                                            <div>
                                                <p className="text-secondary">Profit per Unit</p>
                                                <p className="font-bold text-blue-600">
                                                    ₹{(parseFloat(itemFormData.sellingPrice || 0) - parseFloat(itemFormData.purchasePrice || 0)).toFixed(2)}
                                                    {' '}
                                                    ({itemFormData.purchasePrice > 0 ? 
                                                        (((parseFloat(itemFormData.sellingPrice || 0) - parseFloat(itemFormData.purchasePrice || 0)) / parseFloat(itemFormData.purchasePrice)) * 100).toFixed(1) 
                                                        : '0'}%)
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="flex gap-4 pt-6">
                                    <button
                                        type="button"
                                        onClick={() => setShowItemForm(false)}
                                        className="flex-1 px-6 py-3 border border-border text-foreground rounded-lg hover:bg-muted transition-all font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 bg-primary hover:bg-accent text-white px-6 py-3 rounded-lg transition-all font-medium shadow-sm hover:shadow-md"
                                    >
                                        {editingItem ? 'Update Item' : 'Add Item'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {showAssignForm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="inventory-card w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl">
                        <div className="p-8">
                            <h2 className="text-2xl font-bold text-foreground mb-8">Assign Stock to Warehouse</h2>

                            <form onSubmit={handleAssignStock} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Select Inventory Item *
                                    </label>
                                    <select
                                        value={assignFormData.inventoryId}
                                        onChange={(e) => setAssignFormData({ ...assignFormData, inventoryId: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                        required
                                    >
                                        <option value="">Choose an item</option>
                                        {inventory.filter(i => i.status).map(item => (
                                            <option key={item.id} value={item.id}>
                                                {item.name} - {item.sku}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Select Warehouse *
                                    </label>
                                    <select
                                        value={assignFormData.warehouseId}
                                        onChange={(e) => setAssignFormData({ ...assignFormData, warehouseId: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                        required
                                    >
                                        <option value="">Choose a warehouse</option>
                                        {warehouses.map(wh => (
                                            <option key={wh.id} value={wh.id}>
                                                {wh.name} - {wh.location}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Quantity *
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="Enter quantity to add"
                                        value={assignFormData.quantity}
                                        onChange={(e) => setAssignFormData({ ...assignFormData, quantity: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                        required
                                        min="1"
                                    />
                                    <p className="text-sm text-secondary mt-2">This will add to existing stock in the warehouse</p>
                                </div>

                                <div className="flex gap-4 pt-6">
                                    <button
                                        type="button"
                                        onClick={() => setShowAssignForm(false)}
                                        className="flex-1 px-6 py-3 border border-border text-foreground rounded-lg hover:bg-muted transition-all font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 bg-primary hover:bg-accent text-white px-6 py-3 rounded-lg transition-all font-medium shadow-sm hover:shadow-md"
                                    >
                                        Assign Stock
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {showAdjustForm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="inventory-card w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl">
                        <div className="p-8">
                            <h2 className="text-2xl font-bold text-foreground mb-8">Adjust Stock Quantity</h2>

                            <form onSubmit={handleAdjustStock} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Select Inventory Item *
                                    </label>
                                    <select
                                        value={adjustFormData.inventoryId}
                                        onChange={(e) => setAdjustFormData({ ...adjustFormData, inventoryId: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                        required
                                    >
                                        <option value="">Choose an item</option>
                                        {inventory.filter(i => i.status).map(item => (
                                            <option key={item.id} value={item.id}>
                                                {item.name} - {item.sku}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Select Warehouse *
                                    </label>
                                    <select
                                        value={adjustFormData.warehouseId}
                                        onChange={(e) => setAdjustFormData({ ...adjustFormData, warehouseId: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                        required
                                    >
                                        <option value="">Choose a warehouse</option>
                                        {warehouses.map(wh => (
                                            <option key={wh.id} value={wh.id}>
                                                {wh.name} - {wh.location}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Adjustment Quantity *
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="Enter quantity (use + or -)"
                                        value={adjustFormData.quantity}
                                        onChange={(e) => setAdjustFormData({ ...adjustFormData, quantity: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                        required
                                    />
                                    <p className="text-sm text-secondary mt-2">
                                        Use positive numbers to add stock, negative to reduce (e.g., -10 to remove 10 items)
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-foreground mb-3">
                                        Remarks
                                    </label>
                                    <textarea
                                        placeholder="Enter reason for adjustment (optional)"
                                        value={adjustFormData.remarks}
                                        onChange={(e) => setAdjustFormData({ ...adjustFormData, remarks: e.target.value })}
                                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                        rows="3"
                                    />
                                </div>

                                <div className="flex gap-4 pt-6">
                                    <button
                                        type="button"
                                        onClick={() => setShowAdjustForm(false)}
                                        className="flex-1 px-6 py-3 border border-border text-foreground rounded-lg hover:bg-muted transition-all font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-all font-medium shadow-sm hover:shadow-md"
                                    >
                                        Adjust Stock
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