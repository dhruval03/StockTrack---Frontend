'use client'
import { useEffect, useState, useCallback, useReducer } from 'react'
import { Package, Edit3, Search, Filter, AlertTriangle, CheckCircle, MapPin, RefreshCcw, Send, TrendingUp, Clock, Users, Truck, X, Loader2 } from 'lucide-react'
import { fetchAllWarehouses } from '@/app/lib/warehouseApi'
import { getInventoryByWarehouse, adjustInventoryQuantity, fetchAllCategories } from '@/app/lib/inventoryApi'

// Action types for reducer
const ACTION_TYPES = {
    SET_INVENTORY: 'SET_INVENTORY',
    UPDATE_ITEM: 'UPDATE_ITEM',
    ADD_ITEM: 'ADD_ITEM',
    DELETE_ITEM: 'DELETE_ITEM',
    ADJUST_STOCK: 'ADJUST_STOCK',
    ADD_TRANSFER: 'ADD_TRANSFER',
    UPDATE_TRANSFER: 'UPDATE_TRANSFER',
    DELETE_TRANSFER: 'DELETE_TRANSFER',
    SET_FILTERS: 'SET_FILTERS',
    RESET_FILTERS: 'RESET_FILTERS',
    SET_WAREHOUSES: 'SET_WAREHOUSES',
    SET_CATEGORIES: 'SET_CATEGORIES'
}

// Initial state
const initialState = {
    inventory: [],
    transfers: [],
    warehouses: [],
    categories: [],
    filters: {
        searchTerm: '',
        categoryFilter: 'ALL',
        statusFilter: 'ALL'
    }
}

// Helper function
const getItemStatus = (quantity, minStock) => {
    if (quantity === 0) return 'Out of Stock'
    if (quantity <= minStock) return 'Low Stock'
    return 'In Stock'
}

// Reducer function
const inventoryReducer = (state, action) => {
    switch (action.type) {
        case ACTION_TYPES.SET_INVENTORY:
            return { ...state, inventory: action.payload }
        
        case ACTION_TYPES.SET_WAREHOUSES:
            return { ...state, warehouses: action.payload }
        
        case ACTION_TYPES.SET_CATEGORIES:
            return { ...state, categories: action.payload }
        
        case ACTION_TYPES.UPDATE_ITEM:
            return {
                ...state,
                inventory: state.inventory.map(item =>
                    item.id === action.payload.id ? { ...item, ...action.payload.updates } : item
                )
            }
        
        case ACTION_TYPES.ADD_ITEM:
            return {
                ...state,
                inventory: [...state.inventory, action.payload]
            }
        
        case ACTION_TYPES.DELETE_ITEM:
            return {
                ...state,
                inventory: state.inventory.filter(item => item.id !== action.payload)
            }
        
        case ACTION_TYPES.ADJUST_STOCK:
            return {
                ...state,
                inventory: state.inventory.map(item => {
                    if (item.id === action.payload.itemId) {
                        const newQuantity = action.payload.newQuantity
                        const newStatus = getItemStatus(newQuantity, item.minStock)
                        
                        return {
                            ...item,
                            quantity: newQuantity,
                            available: action.payload.newAvailable || newQuantity,
                            status: newStatus,
                            lastUpdated: new Date().toISOString().split('T')[0]
                        }
                    }
                    return item
                })
            }
        
        case ACTION_TYPES.ADD_TRANSFER:
            return {
                ...state,
                transfers: [...state.transfers, action.payload]
            }
        
        case ACTION_TYPES.UPDATE_TRANSFER:
            return {
                ...state,
                transfers: state.transfers.map(transfer =>
                    transfer.id === action.payload.id 
                        ? { ...transfer, ...action.payload.updates }
                        : transfer
                )
            }
        
        case ACTION_TYPES.DELETE_TRANSFER:
            return {
                ...state,
                transfers: state.transfers.filter(transfer => transfer.id !== action.payload)
            }
        
        case ACTION_TYPES.SET_FILTERS:
            return {
                ...state,
                filters: { ...state.filters, ...action.payload }
            }
        
        case ACTION_TYPES.RESET_FILTERS:
            return {
                ...state,
                filters: { searchTerm: '', categoryFilter: 'ALL', statusFilter: 'ALL' }
            }
        
        default:
            return state
    }
}

export default function ManagerInventoryPage() {
    const [state, dispatch] = useReducer(inventoryReducer, initialState)
    const [currentWarehouse, setCurrentWarehouse] = useState(null)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false)
    const [showStockModal, setShowStockModal] = useState(false)
    const [showTransferModal, setShowTransferModal] = useState(false)
    const [selectedItem, setSelectedItem] = useState(null)
    const [processingAction, setProcessingAction] = useState(false)
    const [stockAdjustment, setStockAdjustment] = useState({
        type: 'receive',
        quantity: '',
        reference: '',
        notes: ''
    })
    const [transferRequest, setTransferRequest] = useState({
        toWarehouseId: '',
        quantity: '',
        priority: 'normal',
        notes: ''
    })

    // Fetch initial data
    useEffect(() => {
        fetchWarehousesData()
        fetchCategoriesData()
    }, [])

    // Fetch inventory when warehouse changes
    useEffect(() => {
        if (currentWarehouse) {
            fetchInventoryData()
        }
    }, [currentWarehouse])

    // Fetch warehouses
    const fetchWarehousesData = async () => {
        try {
            const data = await fetchAllWarehouses()
            
            if (!data || data.length === 0) {
                const defaultWarehouse = { id: 1, name: 'Main Warehouse', location: 'Default Location' }
                dispatch({ type: ACTION_TYPES.SET_WAREHOUSES, payload: [defaultWarehouse] })
                setCurrentWarehouse(defaultWarehouse.id)
                return
            }
            
            dispatch({ type: ACTION_TYPES.SET_WAREHOUSES, payload: data })
            setCurrentWarehouse(data[0].id)
        } catch (err) {
            console.error('Warehouse fetch error:', err)
            const defaultWarehouse = { id: 1, name: 'Main Warehouse', location: 'Default Location' }
            dispatch({ type: ACTION_TYPES.SET_WAREHOUSES, payload: [defaultWarehouse] })
            setCurrentWarehouse(defaultWarehouse.id)
        }
    }

    // Fetch categories
    const fetchCategoriesData = async () => {
        try {
            const data = await fetchAllCategories()
            dispatch({ type: ACTION_TYPES.SET_CATEGORIES, payload: data.filter(cat => cat.status) })
        } catch (err) {
            console.error('Categories fetch error:', err)
        }
    }

    // Fetch inventory data
    const fetchInventoryData = async () => {
        if (!currentWarehouse) return
        
        setLoading(true)
        try {
            const data = await getInventoryByWarehouse(currentWarehouse)
            
            // Transform backend data to match frontend format
            const transformedInventory = data.map(item => ({
                id: item.inventory.id,
                name: item.inventory.name,
                sku: item.inventory.sku,
                category: item.inventory.category?.name || 'Other',
                categoryId: item.inventory.categoryId,
                brand: item.inventory.brand || 'Generic',
                quantity: item.quantity,
                minStock: item.inventory.minStock || 10,
                maxStock: item.inventory.maxStock || 100,
                unitPrice: parseFloat(item.inventory.sellingPrice),
                purchasePrice: parseFloat(item.inventory.purchasePrice),
                totalValue: item.quantity * parseFloat(item.inventory.sellingPrice),
                location: item.warehouse?.location || 'N/A',
                status: getItemStatus(item.quantity, item.inventory.minStock || 10),
                lastUpdated: new Date(item.updatedAt || Date.now()).toISOString().split('T')[0],
                unit: item.inventory.unit || 'pcs',
                description: item.inventory.description,
                warehouseInventoryId: item.id,
                warehouseId: item.warehouseId,
                reserved: 0,
                available: item.quantity,
                lastMovement: {
                    type: 'N/A',
                    quantity: 0,
                    date: new Date().toISOString().split('T')[0],
                    reference: 'N/A'
                }
            }))
            
            dispatch({ type: ACTION_TYPES.SET_INVENTORY, payload: transformedInventory })
            setLoading(false)
        } catch (err) {
            console.error('Inventory fetch error:', err)
            setError('Failed to load inventory: ' + err.message)
            setLoading(false)
        }
    }

    // Auto-dismiss notifications
    useEffect(() => {
        if (success || error) {
            const timer = setTimeout(() => {
                setSuccess('')
                setError('')
            }, 5000)
            return () => clearTimeout(timer)
        }
    }, [success, error])

    // Filter inventory based on current filters
    const filteredInventory = useCallback(() => {
        let filtered = [...state.inventory]
        
        if (state.filters.searchTerm) {
            const term = state.filters.searchTerm.toLowerCase()
            filtered = filtered.filter(item => 
                item.name.toLowerCase().includes(term) ||
                item.sku.toLowerCase().includes(term) ||
                item.brand.toLowerCase().includes(term) ||
                item.location.toLowerCase().includes(term)
            )
        }
        
        if (state.filters.categoryFilter !== 'ALL') {
            filtered = filtered.filter(item => item.categoryId === parseInt(state.filters.categoryFilter))
        }
        
        if (state.filters.statusFilter !== 'ALL') {
            filtered = filtered.filter(item => item.status === state.filters.statusFilter)
        }
        
        return filtered
    }, [state.inventory, state.filters])

    // Calculate statistics
    const stats = useCallback(() => {
        const inventory = state.inventory
        return {
            totalItems: inventory.length,
            totalValue: inventory.reduce((sum, item) => sum + item.totalValue, 0),
            totalReserved: inventory.reduce((sum, item) => sum + (item.reserved || 0), 0),
            lowStock: inventory.filter(item => item.status === 'Low Stock').length,
            outOfStock: inventory.filter(item => item.status === 'Out of Stock').length
        }
    }, [state.inventory])

    const currentStats = stats()

    // Handle stock adjustment
    const handleStockAdjustment = async () => {
        if (!selectedItem || !stockAdjustment.quantity || !stockAdjustment.reference) {
            setError('Please fill in all required fields')
            return
        }

        const quantity = parseInt(stockAdjustment.quantity)
        
        if (quantity <= 0) {
            setError('Quantity must be greater than 0')
            return
        }

        if (stockAdjustment.type === 'issue' && quantity > (selectedItem.available || selectedItem.quantity)) {
            setError('Cannot issue more than available quantity')
            return
        }

        setProcessingAction(true)

        try {
            const adjustment = stockAdjustment.type === 'receive' ? quantity : -quantity
            
            await adjustInventoryQuantity({
                warehouseId: currentWarehouse,
                inventoryId: selectedItem.id,
                quantity: adjustment,
                remarks: `${stockAdjustment.reference} - ${stockAdjustment.notes}`
            })

            await fetchInventoryData() // Refresh inventory

            setShowStockModal(false)
            setStockAdjustment({ type: 'receive', quantity: '', reference: '', notes: '' })
            setSuccess(`Stock ${stockAdjustment.type === 'receive' ? 'received' : 'issued'} successfully`)
        } catch (err) {
            setError(err.message)
        } finally {
            setProcessingAction(false)
        }
    }

    // Handle transfer request
    const handleTransferRequest = async () => {
        if (!selectedItem || !transferRequest.quantity || !transferRequest.notes || !transferRequest.toWarehouseId) {
            setError('Please fill in all required fields')
            return
        }

        const quantity = parseInt(transferRequest.quantity)
        
        if (quantity <= 0) {
            setError('Quantity must be greater than 0')
            return
        }

        if (quantity > (selectedItem.available || selectedItem.quantity)) {
            setError('Cannot transfer more than available quantity')
            return
        }

        setProcessingAction(true)

        try {
            // Simulate transfer for now (replace with actual API when available)
            const newTransfer = {
                id: state.transfers.length + 1,
                itemId: selectedItem.id,
                item: selectedItem.name,
                from: state.warehouses.find(w => w.id === currentWarehouse)?.name,
                to: state.warehouses.find(w => w.id === parseInt(transferRequest.toWarehouseId))?.name,
                quantity: quantity,
                status: 'Pending Approval',
                requested: new Date().toISOString().split('T')[0],
                priority: transferRequest.priority,
                notes: transferRequest.notes,
                createdAt: new Date().toISOString()
            }

            dispatch({
                type: ACTION_TYPES.ADD_TRANSFER,
                payload: newTransfer
            })

            // Reserve the stock locally
            dispatch({
                type: ACTION_TYPES.UPDATE_ITEM,
                payload: {
                    id: selectedItem.id,
                    updates: {
                        reserved: (selectedItem.reserved || 0) + quantity,
                        available: (selectedItem.available || selectedItem.quantity) - quantity
                    }
                }
            })

            setShowTransferModal(false)
            setTransferRequest({ toWarehouseId: '', quantity: '', priority: 'normal', notes: '' })
            setSuccess('Transfer request submitted successfully')
        } catch (err) {
            setError(err.message)
        } finally {
            setProcessingAction(false)
        }
    }

    // Handle filter changes
    const handleFilterChange = useCallback((filterName, value) => {
        dispatch({
            type: ACTION_TYPES.SET_FILTERS,
            payload: { [filterName]: value }
        })
    }, [])

    const handleResetFilters = useCallback(() => {
        dispatch({ type: ACTION_TYPES.RESET_FILTERS })
    }, [])

    const getStatusBadgeClass = (status) => {
        switch (status) {
            case 'In Stock':
                return 'bg-green-100 text-green-800'
            case 'Low Stock':
                return 'bg-yellow-100 text-yellow-800'
            case 'Out of Stock':
                return 'bg-red-100 text-red-800'
            default:
                return 'bg-gray-100 text-gray-800'
        }
    }

    const getCategoryBadgeClass = (category) => {
        const colors = [
            'bg-blue-100 text-blue-800',
            'bg-purple-100 text-purple-800',
            'bg-orange-100 text-orange-800',
            'bg-pink-100 text-pink-800',
            'bg-green-100 text-green-800'
        ]
        return colors[Math.abs(category.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)) % colors.length]
    }

    const currentWarehouseName = state.warehouses.find(w => w.id === currentWarehouse)?.name || 'Warehouse'

    if (loading && state.inventory.length === 0) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50">
                <div className="flex items-center justify-center min-h-screen">
                    <div className="text-center">
                        <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
                        <p className="text-gray-600">Loading inventory...</p>
                    </div>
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
                            <div className="bg-gradient-to-br from-blue-500 to-emerald-500 p-3 rounded-xl shadow-lg">
                                <MapPin className="w-7 h-7 text-white" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">{currentWarehouseName} - Inventory</h1>
                                <p className="text-base text-gray-600 mt-1">Live inventory management system</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            {state.warehouses.length > 1 && (
                                <select
                                    value={currentWarehouse || ''}
                                    onChange={(e) => setCurrentWarehouse(parseInt(e.target.value))}
                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    {state.warehouses.map(wh => (
                                        <option key={wh.id} value={wh.id}>
                                            {wh.name}
                                        </option>
                                    ))}
                                </select>
                            )}
                            <button
                                onClick={fetchInventoryData}
                                disabled={loading}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all disabled:opacity-50"
                                title="Refresh"
                            >
                                <RefreshCcw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Total Items</p>
                                <p className="text-3xl font-bold text-gray-900">{currentStats.totalItems}</p>
                            </div>
                            <Package className="w-10 h-10 text-blue-600" />
                        </div>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Warehouse Value</p>
                                <p className="text-3xl font-bold text-green-600">₹{currentStats.totalValue.toFixed(2)}</p>
                            </div>
                            <TrendingUp className="w-10 h-10 text-green-600" />
                        </div>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Reserved Stock</p>
                                <p className="text-3xl font-bold text-blue-600">{currentStats.totalReserved}</p>
                            </div>
                            <Clock className="w-10 h-10 text-blue-600" />
                        </div>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Low Stock</p>
                                <p className="text-3xl font-bold text-yellow-600">{currentStats.lowStock}</p>
                            </div>
                            <AlertTriangle className="w-10 h-10 text-yellow-600" />
                        </div>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Out of Stock</p>
                                <p className="text-3xl font-bold text-red-600">{currentStats.outOfStock}</p>
                            </div>
                            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                                <span className="text-red-600 font-bold text-lg">!</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Controls */}
                <div className="bg-white rounded-xl p-6 mb-8 shadow-sm border border-gray-100">
                    <div className="flex flex-col lg:flex-row gap-6 lg:items-center lg:justify-between">
                        <div className="flex flex-col sm:flex-row gap-4 flex-1">
                            {/* Search */}
                            <div className="relative flex-1 max-w-sm">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    placeholder="Search items, SKU, location..."
                                    value={state.filters.searchTerm}
                                    onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
                                    className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                />
                            </div>

                            {/* Filters */}
                            <div className="flex gap-4">
                                <select
                                    value={state.filters.categoryFilter}
                                    onChange={(e) => handleFilterChange('categoryFilter', e.target.value)}
                                    className="px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all min-w-32"
                                >
                                    <option value="ALL">All Categories</option>
                                    {state.categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>

                                <select
                                    value={state.filters.statusFilter}
                                    onChange={(e) => handleFilterChange('statusFilter', e.target.value)}
                                    className="px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all min-w-32"
                                >
                                    <option value="ALL">All Status</option>
                                    <option value="In Stock">In Stock</option>
                                    <option value="Low Stock">Low Stock</option>
                                    <option value="Out of Stock">Out of Stock</option>
                                </select>
                                
                                {(state.filters.searchTerm || state.filters.categoryFilter !== 'ALL' || state.filters.statusFilter !== 'ALL') && (
                                    <button
                                        onClick={handleResetFilters}
                                        className="px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 hover:bg-gray-50 transition-all flex items-center gap-2"
                                    >
                                        <X className="w-4 h-4" />
                                        Reset
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Success/Error Messages */}
                {success && (
                    <div className="bg-white rounded-xl p-4 mb-8 border-l-4 border-green-500 shadow-sm">
                        <p className="text-green-700 font-medium flex items-center gap-2">
                            <CheckCircle className="w-5 h-5" />
                            {success}
                        </p>
                    </div>
                )}

                {error && (
                    <div className="bg-white rounded-xl p-4 mb-8 border-l-4 border-red-500 shadow-sm">
                        <p className="text-red-700 font-medium flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5" />
                            {error}
                        </p>
                    </div>
                )}

                {/* Inventory Table */}
                <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-700">#</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-700">Item Details</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-700">Location</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-700">Stock Info</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-700">Value</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-700">Status</th>
                                    <th className="text-left px-6 py-5 font-semibold text-sm text-gray-700">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredInventory().map((item, index) => (
                                    <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-5 text-gray-600 font-medium text-sm">
                                            {index + 1}
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center space-x-4">
                                                <div className="w-11 h-11 bg-gradient-to-r from-blue-500 to-emerald-500 text-white rounded-full flex items-center justify-center font-semibold text-lg">
                                                    {item.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-gray-900 text-base">{item.name}</div>
                                                    <div className="text-sm text-gray-600 mt-0.5">SKU: {item.sku}</div>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${getCategoryBadgeClass(item.category)}`}>
                                                            {item.category}
                                                        </span>
                                                        <span className="text-xs text-gray-500">{item.brand}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-2">
                                                <MapPin className="w-4 h-4 text-gray-400" />
                                                <span className="text-sm text-gray-600">{item.location}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="space-y-1.5">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-semibold text-gray-900">Qty: {item.quantity}</span>
                                                    <span className="text-xs text-gray-500">{item.unit}</span>
                                                </div>
                                                <div className="text-xs text-gray-600">
                                                    Available: <span className="font-medium text-green-600">{item.available}</span>
                                                </div>
                                                {item.reserved > 0 && (
                                                    <div className="text-xs text-gray-600">
                                                        Reserved: <span className="font-medium text-blue-600">{item.reserved}</span>
                                                    </div>
                                                )}
                                                <div className="text-xs text-gray-500">
                                                    Min: {item.minStock} / Max: {item.maxStock}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="space-y-1">
                                                <div className="text-sm font-semibold text-gray-900">
                                                    ₹{item.totalValue.toFixed(2)}
                                                </div>
                                                <div className="text-xs text-gray-600">
                                                    Unit: ₹{item.unitPrice.toFixed(2)}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold ${getStatusBadgeClass(item.status)}`}>
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => {
                                                        setSelectedItem(item)
                                                        setShowStockModal(true)
                                                    }}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                                    title="Adjust Stock"
                                                >
                                                    <Edit3 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setSelectedItem(item)
                                                        setShowTransferModal(true)
                                                    }}
                                                    className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-all"
                                                    title="Request Transfer"
                                                >
                                                    <Truck className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        
                        {filteredInventory().length === 0 && (
                            <div className="text-center py-16">
                                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500 text-lg">No items found</p>
                                <p className="text-gray-400 text-sm mt-2">Try adjusting your filters</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Stock Adjustment Modal */}
            {showStockModal && selectedItem && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-200">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-2xl font-bold text-gray-900">Adjust Stock</h3>
                                <button
                                    onClick={() => {
                                        setShowStockModal(false)
                                        setStockAdjustment({ type: 'receive', quantity: '', reference: '', notes: '' })
                                    }}
                                    className="p-2 hover:bg-gray-100 rounded-lg transition-all"
                                >
                                    <X className="w-5 h-5 text-gray-500" />
                                </button>
                            </div>
                            <p className="text-sm text-gray-600">{selectedItem.name} ({selectedItem.sku})</p>
                        </div>

                        <div className="p-6 space-y-5">
                            <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-gray-600 mb-1">Current Stock</p>
                                        <p className="text-xl font-bold text-gray-900">{selectedItem.quantity}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-600 mb-1">Available</p>
                                        <p className="text-xl font-bold text-green-600">{selectedItem.available}</p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Adjustment Type *
                                </label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => setStockAdjustment({ ...stockAdjustment, type: 'receive' })}
                                        className={`px-4 py-3 rounded-lg font-medium transition-all ${
                                            stockAdjustment.type === 'receive'
                                                ? 'bg-green-600 text-white'
                                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                    >
                                        Receive
                                    </button>
                                    <button
                                        onClick={() => setStockAdjustment({ ...stockAdjustment, type: 'issue' })}
                                        className={`px-4 py-3 rounded-lg font-medium transition-all ${
                                            stockAdjustment.type === 'issue'
                                                ? 'bg-orange-600 text-white'
                                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                    >
                                        Issue
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Quantity *
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    value={stockAdjustment.quantity}
                                    onChange={(e) => setStockAdjustment({ ...stockAdjustment, quantity: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="Enter quantity"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Reference/Invoice No. *
                                </label>
                                <input
                                    type="text"
                                    value={stockAdjustment.reference}
                                    onChange={(e) => setStockAdjustment({ ...stockAdjustment, reference: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="PO-12345 or INV-67890"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Notes
                                </label>
                                <textarea
                                    value={stockAdjustment.notes}
                                    onChange={(e) => setStockAdjustment({ ...stockAdjustment, notes: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                    rows={3}
                                    placeholder="Additional notes..."
                                />
                            </div>
                        </div>

                        <div className="p-6 border-t border-gray-200 flex gap-3">
                            <button
                                onClick={() => {
                                    setShowStockModal(false)
                                    setStockAdjustment({ type: 'receive', quantity: '', reference: '', notes: '' })
                                }}
                                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleStockAdjustment}
                                disabled={processingAction}
                                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {processingAction ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    'Confirm Adjustment'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Transfer Request Modal */}
            {showTransferModal && selectedItem && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-200">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-2xl font-bold text-gray-900">Request Transfer</h3>
                                <button
                                    onClick={() => {
                                        setShowTransferModal(false)
                                        setTransferRequest({ toWarehouseId: '', quantity: '', priority: 'normal', notes: '' })
                                    }}
                                    className="p-2 hover:bg-gray-100 rounded-lg transition-all"
                                >
                                    <X className="w-5 h-5 text-gray-500" />
                                </button>
                            </div>
                            <p className="text-sm text-gray-600">{selectedItem.name} ({selectedItem.sku})</p>
                        </div>

                        <div className="p-6 space-y-5">
                            <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-gray-600 mb-1">Available Stock</p>
                                        <p className="text-xl font-bold text-green-600">{selectedItem.available}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-600 mb-1">From Location</p>
                                        <p className="text-sm font-semibold text-gray-900">{currentWarehouseName}</p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    To Warehouse *
                                </label>
                                <select
                                    value={transferRequest.toWarehouseId}
                                    onChange={(e) => setTransferRequest({ ...transferRequest, toWarehouseId: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    <option value="">Select warehouse</option>
                                    {state.warehouses
                                        .filter(wh => wh.id !== currentWarehouse)
                                        .map(wh => (
                                            <option key={wh.id} value={wh.id}>
                                                {wh.name}
                                            </option>
                                        ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Quantity *
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    max={selectedItem.available}
                                    value={transferRequest.quantity}
                                    onChange={(e) => setTransferRequest({ ...transferRequest, quantity: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="Enter quantity"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Priority
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                    {['normal', 'high', 'urgent'].map(priority => (
                                        <button
                                            key={priority}
                                            onClick={() => setTransferRequest({ ...transferRequest, priority })}
                                            className={`px-4 py-2 rounded-lg font-medium text-sm transition-all capitalize ${
                                                transferRequest.priority === priority
                                                    ? 'bg-purple-600 text-white'
                                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            }`}
                                        >
                                            {priority}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Reason for Transfer *
                                </label>
                                <textarea
                                    value={transferRequest.notes}
                                    onChange={(e) => setTransferRequest({ ...transferRequest, notes: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                    rows={3}
                                    placeholder="Explain why this transfer is needed..."
                                />
                            </div>
                        </div>

                        <div className="p-6 border-t border-gray-200 flex gap-3">
                            <button
                                onClick={() => {
                                    setShowTransferModal(false)
                                    setTransferRequest({ toWarehouseId: '', quantity: '', priority: 'normal', notes: '' })
                                }}
                                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleTransferRequest}
                                disabled={processingAction}
                                className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {processingAction ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-4 h-4" />
                                        Submit Request
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}