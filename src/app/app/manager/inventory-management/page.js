'use client'
import { useEffect, useState, useCallback, useReducer } from 'react'
import { Package, Plus, Edit3, Search, Filter, AlertTriangle, CheckCircle, ArrowUpDown, FileText, BarChart3, MapPin, RefreshCcw, Send, TrendingUp, Clock, Users, Truck, X, Loader2 } from 'lucide-react'

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Get auth headers
const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
};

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

// Helper function
const getItemStatus = (quantity, minStock) => {
    if (quantity === 0) return 'Out of Stock'
    if (quantity <= minStock) return 'Low Stock'
    return 'In Stock'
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
        fetchWarehouses()
        fetchCategories()
    }, [])

    // Fetch inventory when warehouse changes
    useEffect(() => {
        if (currentWarehouse) {
            fetchInventoryData()
        }
    }, [currentWarehouse])

    // Fetch warehouses
    const fetchWarehouses = async () => {
        try {
            const res = await fetch(`${BASE_URL}/warehouse/all`, {
                headers: getHeaders(),
            })
            
            if (!res.ok) {
                const defaultWarehouse = { id: 1, name: 'Main Warehouse', location: 'Default Location' }
                dispatch({ type: ACTION_TYPES.SET_WAREHOUSES, payload: [defaultWarehouse] })
                setCurrentWarehouse(defaultWarehouse.id)
                return
            }
            
            const data = await res.json()
            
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
    const fetchCategories = async () => {
        try {
            const res = await fetch(`${BASE_URL}/category/all`, {
                headers: getHeaders(),
            })
            
            if (!res.ok) throw new Error('Failed to fetch categories')
            
            const data = await res.json()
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
            const res = await fetch(`${BASE_URL}/inventory/warehouse/${currentWarehouse}`, {
                headers: getHeaders(),
            })
            
            if (!res.ok) throw new Error('Failed to fetch inventory')
            
            const data = await res.json()
            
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
            
            const res = await fetch(`${BASE_URL}/inventory/adjust`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({
                    warehouseId: currentWarehouse,
                    inventoryId: selectedItem.id,
                    quantity: adjustment,
                    remarks: `${stockAdjustment.reference} - ${stockAdjustment.notes}`
                })
            })

            if (!res.ok) {
                const errorData = await res.json()
                throw new Error(errorData.message || 'Failed to adjust stock')
            }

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
            // TODO: Replace with actual transfer API endpoint when available
            // const res = await fetch(`${BASE_URL}/transfer/create`, {
            //     method: 'POST',
            //     headers: getHeaders(),
            //     body: JSON.stringify({
            //         inventoryId: selectedItem.id,
            //         fromWarehouseId: currentWarehouse,
            //         toWarehouseId: transferRequest.toWarehouseId,
            //         quantity: quantity,
            //         priority: transferRequest.priority,
            //         notes: transferRequest.notes
            //     })
            // })

            // if (!res.ok) {
            //     const errorData = await res.json()
            //     throw new Error(errorData.message || 'Failed to create transfer request')
            // }

            // Simulate transfer for now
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

    // Handle transfer approval/rejection
    const handleTransferAction = useCallback((transferId, action) => {
        const transfer = state.transfers.find(t => t.id === transferId)
        if (!transfer) return

        if (action === 'approve') {
            dispatch({
                type: ACTION_TYPES.UPDATE_TRANSFER,
                payload: {
                    id: transferId,
                    updates: {
                        status: 'In Transit',
                        eta: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
                    }
                }
            })
            setSuccess('Transfer approved and in transit')
        } else if (action === 'reject') {
            // Release reserved stock
            const item = state.inventory.find(i => i.id === transfer.itemId)
            if (item) {
                dispatch({
                    type: ACTION_TYPES.UPDATE_ITEM,
                    payload: {
                        id: item.id,
                        updates: {
                            reserved: Math.max(0, (item.reserved || 0) - transfer.quantity),
                            available: (item.available || item.quantity) + transfer.quantity
                        }
                    }
                })
            }
            
            dispatch({
                type: ACTION_TYPES.DELETE_TRANSFER,
                payload: transferId
            })
            setSuccess('Transfer request rejected')
        } else if (action === 'complete') {
            // Complete the transfer
            const item = state.inventory.find(i => i.id === transfer.itemId)
            if (item) {
                dispatch({
                    type: ACTION_TYPES.UPDATE_ITEM,
                    payload: {
                        id: item.id,
                        updates: {
                            quantity: Math.max(0, item.quantity - transfer.quantity),
                            reserved: Math.max(0, (item.reserved || 0) - transfer.quantity),
                            totalValue: Math.max(0, item.quantity - transfer.quantity) * item.unitPrice,
                            status: getItemStatus(Math.max(0, item.quantity - transfer.quantity), item.minStock)
                        }
                    }
                })
            }
            
            dispatch({
                type: ACTION_TYPES.DELETE_TRANSFER,
                payload: transferId
            })
            setSuccess('Transfer completed successfully')
        }
    }, [state.transfers, state.inventory])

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

    const getTransferStatusBadge = (status) => {
        switch (status) {
            case 'In Transit':
                return 'bg-blue-100 text-blue-800'
            case 'Pending Approval':
                return 'bg-yellow-100 text-yellow-800'
            case 'Completed':
                return 'bg-green-100 text-green-800'
            case 'Rejected':
                return 'bg-red-100 text-red-800'
            default:
                return 'bg-gray-100 text-gray-800'
        }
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
                            <div className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                                ● Live
                            </div>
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
                                                        <span className="text-xs text-gray-600">{item.brand}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="text-gray-900 font-semibold flex items-center gap-2">
                                                <MapPin className="w-4 h-4 text-blue-600" />
                                                {item.location}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="space-y-1">
                                                <div className="text-gray-900 font-semibold">Total: {item.quantity}</div>
                                                <div className="text-sm text-green-600">Available: {item.available || item.quantity}</div>
                                                {item.reserved > 0 && (
                                                    <div className="text-sm text-blue-600">Reserved: {item.reserved}</div>
                                                )}
                                                <div className="text-xs text-gray-600">Min: {item.minStock}</div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="space-y-1">
                                                <div className="text-gray-900 font-semibold">₹{item.totalValue.toFixed(2)}</div>
                                                <div className="text-xs text-gray-600">Unit: ₹{item.unitPrice.toFixed(2)}</div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeClass(item.status)}`}>
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center space-x-2">
                                                <button
                                                    onClick={() => {
                                                        setSelectedItem(item)
                                                        setShowStockModal(true)
                                                    }}
                                                    className="p-2.5 text-blue-600 hover:bg-blue-100 rounded-lg transition-all hover:scale-105"
                                                    title="Stock Adjustment"
                                                >
                                                    <ArrowUpDown className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setSelectedItem(item)
                                                        setShowTransferModal(true)
                                                    }}
                                                    className="p-2.5 text-purple-600 hover:bg-purple-100 rounded-lg transition-all hover:scale-105"
                                                    title="Request Transfer"
                                                >
                                                    <Send className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {filteredInventory().length === 0 && (
                            <div className="text-center py-16">
                                <Package className="w-20 h-20 text-gray-400 mx-auto mb-6" />
                                <h3 className="text-xl font-semibold text-gray-900 mb-3">No inventory items found</h3>
                                <p className="text-gray-600 text-base">
                                    {state.filters.searchTerm || state.filters.categoryFilter !== 'ALL' || state.filters.statusFilter !== 'ALL'
                                        ? 'Try adjusting your search or filters'
                                        : 'No items in this warehouse'
                                    }
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Stock Adjustment Modal */}
            {showStockModal && selectedItem && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl w-full max-w-lg shadow-xl">
                        <div className="p-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                                <ArrowUpDown className="w-6 h-6 text-blue-600" />
                                Stock Adjustment
                            </h2>

                            <div className="bg-gray-50 p-4 rounded-lg mb-6 border border-gray-200">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-emerald-500 text-white rounded-full flex items-center justify-center font-semibold">
                                        {selectedItem.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <div className="font-semibold text-gray-900">{selectedItem.name}</div>
                                        <div className="text-sm text-gray-600">SKU: {selectedItem.sku}</div>
                                    </div>
                                </div>
                                <div className="text-sm text-gray-600">
                                    Current Stock: <span className="font-semibold text-gray-900">{selectedItem.quantity}</span> • 
                                    Available: <span className="font-semibold text-green-600">{selectedItem.available || selectedItem.quantity}</span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-3">
                                        Adjustment Type
                                    </label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            onClick={() => setStockAdjustment({...stockAdjustment, type: 'receive'})}
                                            className={`p-3 rounded-lg border-2 transition-all ${
                                                stockAdjustment.type === 'receive' 
                                                    ? 'border-green-500 bg-green-50 text-green-700' 
                                                    : 'border-gray-300 hover:border-green-300'
                                            }`}
                                        >
                                            <Plus className="w-5 h-5 mx-auto mb-1" />
                                            <div className="text-sm font-semibold">Receive</div>
                                        </button>
                                        <button
                                            onClick={() => setStockAdjustment({...stockAdjustment, type: 'issue'})}
                                            className={`p-3 rounded-lg border-2 transition-all ${
                                                stockAdjustment.type === 'issue' 
                                                    ? 'border-red-500 bg-red-50 text-red-700' 
                                                    : 'border-gray-300 hover:border-red-300'
                                            }`}
                                        >
                                            <ArrowUpDown className="w-5 h-5 mx-auto mb-1" />
                                            <div className="text-sm font-semibold">Issue</div>
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-3">
                                        Quantity
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="Enter quantity"
                                        value={stockAdjustment.quantity}
                                        onChange={(e) => setStockAdjustment({...stockAdjustment, quantity: e.target.value})}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                        required
                                        min="1"
                                        max={stockAdjustment.type === 'issue' ? selectedItem.available || selectedItem.quantity : undefined}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-3">
                                        Reference Number
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="PO/SO/ADJ-XXXXX"
                                        value={stockAdjustment.reference}
                                        onChange={(e) => setStockAdjustment({...stockAdjustment, reference: e.target.value})}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-3">
                                        Notes (Optional)
                                    </label>
                                    <textarea
                                        placeholder="Add any notes about this adjustment"
                                        value={stockAdjustment.notes}
                                        onChange={(e) => setStockAdjustment({...stockAdjustment, notes: e.target.value})}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                                        rows="3"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4 pt-6">
                                <button
                                    onClick={() => {
                                        setShowStockModal(false)
                                        setStockAdjustment({ type: 'receive', quantity: '', reference: '', notes: '' })
                                    }}
                                    disabled={processingAction}
                                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-900 rounded-lg hover:bg-gray-50 transition-all font-medium disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleStockAdjustment}
                                    disabled={!stockAdjustment.quantity || !stockAdjustment.reference || processingAction}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-all font-medium shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {processingAction ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Processing...
                                        </>
                                    ) : (
                                        <>{stockAdjustment.type === 'receive' ? 'Receive Stock' : 'Issue Stock'}</>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Transfer Request Modal */}
            {showTransferModal && selectedItem && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl w-full max-w-lg shadow-xl">
                        <div className="p-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                                <Send className="w-6 h-6 text-blue-600" />
                                Request Transfer
                            </h2>

                            <div className="bg-gray-50 p-4 rounded-lg mb-6 border border-gray-200">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-emerald-500 text-white rounded-full flex items-center justify-center font-semibold">
                                        {selectedItem.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <div className="font-semibold text-gray-900">{selectedItem.name}</div>
                                        <div className="text-sm text-gray-600">SKU: {selectedItem.sku}</div>
                                    </div>
                                </div>
                                <div className="text-sm text-gray-600">
                                    Available for Transfer: <span className="font-semibold text-green-600">{selectedItem.available || selectedItem.quantity}</span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-3">
                                        To Warehouse
                                    </label>
                                    <select
                                        value={transferRequest.toWarehouseId}
                                        onChange={(e) => setTransferRequest({...transferRequest, toWarehouseId: e.target.value})}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    >
                                        <option value="">Select warehouse</option>
                                        {state.warehouses.filter(w => w.id !== currentWarehouse).map(wh => (
                                            <option key={wh.id} value={wh.id}>{wh.name} - {wh.location}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-3">
                                        Quantity to Transfer
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="Enter quantity"
                                        value={transferRequest.quantity}
                                        onChange={(e) => setTransferRequest({...transferRequest, quantity: e.target.value})}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                        required
                                        min="1"
                                        max={selectedItem.available || selectedItem.quantity}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-3">
                                        Priority Level
                                    </label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {['low', 'normal', 'high'].map((priority) => (
                                            <button
                                                key={priority}
                                                onClick={() => setTransferRequest({...transferRequest, priority})}
                                                className={`p-2 rounded-lg border-2 transition-all text-sm font-semibold capitalize ${
                                                    transferRequest.priority === priority
                                                        ? priority === 'high'
                                                            ? 'border-red-500 bg-red-50 text-red-700'
                                                            : priority === 'normal'
                                                            ? 'border-yellow-500 bg-yellow-50 text-yellow-700'
                                                            : 'border-green-500 bg-green-50 text-green-700'
                                                        : 'border-gray-300 hover:border-blue-500'
                                                }`}
                                            >
                                                {priority}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-3">
                                        Reason for Transfer
                                    </label>
                                    <textarea
                                        placeholder="Explain why this transfer is needed"
                                        value={transferRequest.notes}
                                        onChange={(e) => setTransferRequest({...transferRequest, notes: e.target.value})}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                                        rows="3"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4 pt-6">
                                <button
                                    onClick={() => {
                                        setShowTransferModal(false)
                                        setTransferRequest({ toWarehouseId: '', quantity: '', priority: 'normal', notes: '' })
                                    }}
                                    disabled={processingAction}
                                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-900 rounded-lg hover:bg-gray-50 transition-all font-medium disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleTransferRequest}
                                    disabled={!transferRequest.quantity || !transferRequest.notes || !transferRequest.toWarehouseId || processingAction}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-all font-medium shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {processingAction ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Submitting...
                                        </>
                                    ) : (
                                        <>Submit Request</>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}