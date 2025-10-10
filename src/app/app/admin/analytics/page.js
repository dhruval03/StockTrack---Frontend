'use client'
import { useState, useEffect } from 'react'
import { 
    BarChart3, 
    TrendingUp, 
    TrendingDown, 
    IndianRupee, 
    Package, 
    Users, 
    ShoppingCart,
    Download,
    RefreshCw,
    AlertCircle
} from 'lucide-react'

// Update this import path based on your project structure
// import { fetchCompleteAnalytics } from '@/lib/api/analytics'
// import { getAuth } from '@/app/utils/auth'

export default function AnalysisPage() {
    const [timeFilter, setTimeFilter] = useState('THIS_MONTH')
    const [categoryFilter, setCategoryFilter] = useState('ALL')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [analyticsData, setAnalyticsData] = useState(null)

    // Fetch analytics data
    const fetchAnalytics = async () => {
        setLoading(true)
        setError(null)
        
        try {
            // Get auth token from localStorage
            const token = localStorage.getItem('token')
            
            if (!token) {
                throw new Error('No authentication token found. Please login again.')
            }

            // Get API base URL
            const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
            const url = `${BASE_URL}/analytics/complete?timeFilter=${timeFilter}&categoryFilter=${categoryFilter}`
            
            // console.log('Fetching analytics from:', url)
            // console.log('Token:', token.substring(0, 20) + '...')
            
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            })

            console.log('📡 Response status:', response.status)
            console.log('📡 Response ok:', response.ok)

            // Get response text first for debugging
            const responseText = await response.text()
            console.log('📄 Raw response:', responseText)

            if (!response.ok) {
                let errorMessage = `Server error: ${response.status}`
                
                try {
                    const errorData = JSON.parse(responseText)
                    console.error('❌ Error data:', errorData)
                    errorMessage = errorData.message || errorData.error || errorMessage
                } catch (e) {
                    console.error('❌ Could not parse error response:', e)
                    errorMessage = `${errorMessage} - ${responseText}`
                }
                
                throw new Error(errorMessage)
            }

            // Parse successful response
            const data = JSON.parse(responseText)
            console.log('✅ Analytics data received:', data)
            setAnalyticsData(data)
        } catch (err) {
            console.error('💥 Error fetching analytics:', err)
            console.error('💥 Error stack:', err.stack)
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchAnalytics()
    }, [timeFilter, categoryFilter])

    const handleRefresh = () => {
        fetchAnalytics()
    }

    const getGrowthIcon = (growth) => {
        return growth >= 0 ? 
            <TrendingUp className="w-4 h-4 text-green-600" /> : 
            <TrendingDown className="w-4 h-4 text-red-600" />
    }

    const getGrowthColor = (growth) => {
        return growth >= 0 ? 'text-green-600' : 'text-red-600'
    }

    const getActivityIcon = (type) => {
        switch (type) {
            case 'order':
                return <ShoppingCart className="w-4 h-4 text-green-600" />
            case 'inventory':
                return <Package className="w-4 h-4 text-yellow-600" />
            case 'customer':
                return <Users className="w-4 h-4 text-blue-600" />
            default:
                return <AlertCircle className="w-4 h-4 text-gray-600" />
        }
    }

    const getActivityBadgeClass = (status) => {
        switch (status) {
            case 'success':
                return 'bg-green-100 text-green-800'
            case 'warning':
                return 'bg-yellow-100 text-yellow-800'
            case 'info':
                return 'bg-blue-100 text-blue-800'
            default:
                return 'bg-gray-100 text-gray-800'
        }
    }

    if (loading && !analyticsData) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50">
                <div className="flex items-center justify-center min-h-screen">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading analytics...</p>
                    </div>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50">
                <div className="flex items-center justify-center min-h-screen">
                    <div className="bg-white rounded-lg shadow-lg p-8 max-w-md">
                        <div className="text-red-600 mb-4">
                            <AlertCircle className="w-12 h-12 mx-auto" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Error Loading Analytics</h3>
                        <p className="text-gray-600 mb-4">{error}</p>
                        <div className="space-y-2">
                            <button
                                onClick={fetchAnalytics}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all"
                            >
                                Try Again
                            </button>
                            <button
                                onClick={() => {
                                    localStorage.clear()
                                    window.location.href = '/public/login'
                                }}
                                className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg transition-all"
                            >
                                Go to Login
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    if (!analyticsData) return null

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50">
            {/* Header */}
            <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="bg-white p-3 rounded-xl shadow-sm">
                                <BarChart3 className="w-7 h-7 text-blue-600" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
                                <p className="text-base text-gray-600 mt-1">Monitor your business performance and insights</p>
                            </div>
                        </div>
                        <button
                            onClick={handleRefresh}
                            disabled={loading}
                            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all font-medium shadow-sm hover:shadow-md"
                        >
                            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Controls */}
                <div className="bg-white rounded-xl p-6 mb-8 shadow-sm">
                    <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
                        <div className="flex flex-col sm:flex-row gap-4">
                            <select
                                value={timeFilter}
                                onChange={(e) => setTimeFilter(e.target.value)}
                                className="px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                            >
                                <option value="THIS_WEEK">This Week</option>
                                <option value="THIS_MONTH">This Month</option>
                                <option value="LAST_MONTH">Last Month</option>
                                <option value="THIS_QUARTER">This Quarter</option>
                                <option value="THIS_YEAR">This Year</option>
                            </select>
                            
                            <select
                                value={categoryFilter}
                                onChange={(e) => setCategoryFilter(e.target.value)}
                                className="px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                            >
                                <option value="ALL">All Categories</option>
                                <option value="Electronics">Electronics</option>
                                <option value="Furniture">Furniture</option>
                                <option value="Accessories">Accessories</option>
                            </select>
                        </div>
                        
                        <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg flex items-center gap-2 transition-all font-medium shadow-sm hover:shadow-md">
                            <Download className="w-4 h-4" />
                            Export Report
                        </button>
                    </div>
                </div>

                {/* Overview Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                                <IndianRupee className="w-6 h-6 text-green-600" />
                            </div>
                            <div className="flex items-center gap-1">
                                {getGrowthIcon(analyticsData.overview.revenueGrowth)}
                                <span className={`text-sm font-semibold ${getGrowthColor(analyticsData.overview.revenueGrowth)}`}>
                                    {analyticsData.overview.revenueGrowth}%
                                </span>
                            </div>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-600 mb-1">Total Revenue</p>
                            <p className="text-3xl font-bold text-gray-900">₹{analyticsData.overview.totalRevenue.toLocaleString()}</p>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                <ShoppingCart className="w-6 h-6 text-blue-600" />
                            </div>
                            <div className="flex items-center gap-1">
                                {getGrowthIcon(analyticsData.overview.ordersGrowth)}
                                <span className={`text-sm font-semibold ${getGrowthColor(analyticsData.overview.ordersGrowth)}`}>
                                    {analyticsData.overview.ordersGrowth}%
                                </span>
                            </div>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-600 mb-1">Total Orders</p>
                            <p className="text-3xl font-bold text-gray-900">{analyticsData.overview.totalOrders.toLocaleString()}</p>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                                <Package className="w-6 h-6 text-purple-600" />
                            </div>
                            <div className="flex items-center gap-1">
                                {getGrowthIcon(analyticsData.overview.productsGrowth)}
                                <span className={`text-sm font-semibold ${getGrowthColor(analyticsData.overview.productsGrowth)}`}>
                                    {analyticsData.overview.productsGrowth}%
                                </span>
                            </div>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-600 mb-1">Total Products</p>
                            <p className="text-3xl font-bold text-gray-900">{analyticsData.overview.totalProducts}</p>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                                <Users className="w-6 h-6 text-orange-600" />
                            </div>
                            <div className="flex items-center gap-1">
                                {getGrowthIcon(analyticsData.overview.customersGrowth)}
                                <span className={`text-sm font-semibold ${getGrowthColor(analyticsData.overview.customersGrowth)}`}>
                                    {analyticsData.overview.customersGrowth}%
                                </span>
                            </div>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-600 mb-1">Total Customers</p>
                            <p className="text-3xl font-bold text-gray-900">{analyticsData.overview.totalCustomers.toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    {/* Sales Trend Chart */}
                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-gray-900">Sales Trend</h3>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                                Revenue
                                <div className="w-3 h-3 bg-green-600 rounded-full ml-4"></div>
                                Orders
                            </div>
                        </div>
                        <div className="space-y-4">
                            {analyticsData.salesTrend.map((data, index) => {
                                const maxRevenue = Math.max(...analyticsData.salesTrend.map(d => d.revenue || 1))
                                return (
                                    <div key={index} className="flex items-center justify-between">
                                        <div className="flex items-center gap-4 flex-1">
                                            <span className="text-sm font-medium text-gray-600 w-8">{data.month}</span>
                                            <div className="flex-1 flex items-center gap-2">
                                                <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                                                    <div 
                                                        className="h-full bg-blue-600 rounded-full transition-all duration-300"
                                                        style={{ width: `${(data.revenue / maxRevenue) * 100}%` }}
                                                    ></div>
                                                </div>
                                                <span className="text-sm font-semibold text-gray-900 w-16 text-right">
                                                    ₹{(data.revenue / 1000).toFixed(1)}k
                                                </span>
                                            </div>
                                        </div>
                                        <div className="ml-4 text-sm font-medium text-gray-600">
                                            {data.orders} orders
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    {/* Category Breakdown */}
                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <h3 className="text-xl font-bold text-gray-900 mb-6">Category Performance</h3>
                        <div className="space-y-6">
                            {analyticsData.categoryBreakdown.map((category, index) => (
                                <div key={index} className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-semibold text-gray-900">{category.category}</span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-medium text-gray-600">{category.percentage}%</span>
                                            <div className="flex items-center gap-1">
                                                {getGrowthIcon(category.growth)}
                                                <span className={`text-xs font-semibold ${getGrowthColor(category.growth)}`}>
                                                    {Math.abs(category.growth).toFixed(1)}%
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                                            <div 
                                                className="h-full bg-gradient-to-r from-blue-600 to-green-600 rounded-full transition-all duration-500"
                                                style={{ width: `${category.percentage}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between text-xs text-gray-600">
                                        <span>₹{category.revenue.toLocaleString()} revenue</span>
                                        <span>{category.orders} orders</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Top Products & Inventory Analysis */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                    {/* Top Products */}
                    <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm">
                        <h3 className="text-xl font-bold text-gray-900 mb-6">Top Performing Products</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-gray-200">
                                        <th className="text-left py-3 text-sm font-semibold text-gray-600">Product</th>
                                        <th className="text-left py-3 text-sm font-semibold text-gray-600">Sales</th>
                                        <th className="text-left py-3 text-sm font-semibold text-gray-600">Revenue</th>
                                        <th className="text-left py-3 text-sm font-semibold text-gray-600">Growth</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {analyticsData.topProducts.map((product, index) => (
                                        <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                                                        {index + 1}
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-gray-900 text-sm">{product.name}</div>
                                                        <div className="text-xs text-gray-600">{product.category}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 text-gray-900 font-medium">{product.sales}</td>
                                            <td className="py-4 text-gray-900 font-medium">₹{product.revenue.toLocaleString()}</td>
                                            <td className="py-4">
                                                <div className="flex items-center gap-1">
                                                    {getGrowthIcon(product.growth)}
                                                    <span className={`text-sm font-semibold ${getGrowthColor(product.growth)}`}>
                                                        {Math.abs(product.growth).toFixed(1)}%
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Inventory Quick Stats */}
                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <h3 className="text-xl font-bold text-gray-900 mb-6">Inventory Overview</h3>
                        <div className="space-y-6">
                            <div className="text-center">
                                <div className="text-3xl font-bold text-gray-900 mb-2">
                                    ₹{analyticsData.inventoryAnalysis.totalValue.toLocaleString()}
                                </div>
                                <div className="text-sm text-gray-600">Total Inventory Value</div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div className="text-center p-4 bg-green-50 rounded-lg">
                                    <div className="text-2xl font-bold text-green-600 mb-1">
                                        {analyticsData.inventoryAnalysis.inStock}
                                    </div>
                                    <div className="text-xs text-green-700">In Stock</div>
                                </div>
                                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                                    <div className="text-2xl font-bold text-yellow-600 mb-1">
                                        {analyticsData.inventoryAnalysis.lowStock}
                                    </div>
                                    <div className="text-xs text-yellow-700">Low Stock</div>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">Turnover Rate</span>
                                    <span className="text-sm font-semibold text-gray-900">
                                        {analyticsData.inventoryAnalysis.turnoverRate}x
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">Avg. Age</span>
                                    <span className="text-sm font-semibold text-gray-900">
                                        {analyticsData.inventoryAnalysis.averageAge} days
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">Out of Stock</span>
                                    <span className="text-sm font-semibold text-red-600">
                                        {analyticsData.inventoryAnalysis.outOfStock} items
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Customer Insights & Recent Activity */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Customer Insights */}
                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <h3 className="text-xl font-bold text-gray-900 mb-6">Customer Insights</h3>
                        <div className="grid grid-cols-2 gap-6 mb-6">
                            <div className="text-center p-4 bg-blue-50 rounded-lg">
                                <div className="text-2xl font-bold text-blue-600 mb-1">
                                    {analyticsData.customerInsights.newCustomers}
                                </div>
                                <div className="text-xs text-blue-700">New Customers</div>
                            </div>
                            <div className="text-center p-4 bg-green-50 rounded-lg">
                                <div className="text-2xl font-bold text-green-600 mb-1">
                                    {analyticsData.customerInsights.returningCustomers}
                                </div>
                                <div className="text-xs text-green-700">Returning</div>
                            </div>
                        </div>
                        
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">Retention Rate</span>
                                <span className="text-sm font-bold text-green-600">
                                    {analyticsData.customerInsights.retentionRate}%
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">Avg. Order Value</span>
                                <span className="text-sm font-semibold text-gray-900">
                                    ₹{analyticsData.customerInsights.averageOrderValue}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">Customer LTV</span>
                                <span className="text-sm font-semibold text-gray-900">
                                    ₹{analyticsData.customerInsights.customerLifetimeValue}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <h3 className="text-xl font-bold text-gray-900 mb-6">Recent Activity</h3>
                        <div className="space-y-4">
                            {analyticsData.recentActivity.map((activity) => (
                                <div key={activity.id} className="flex items-start gap-4 p-4 hover:bg-gray-50 rounded-lg transition-colors">
                                    <div className="mt-1">
                                        {getActivityIcon(activity.type)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm font-medium text-gray-900 mb-1">
                                            {activity.description}
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs text-gray-600">{activity.time}</span>
                                            {activity.amount && (
                                                <span className="text-sm font-semibold text-green-600">
                                                    ₹{activity.amount}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getActivityBadgeClass(activity.status)}`}>
                                        {activity.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}