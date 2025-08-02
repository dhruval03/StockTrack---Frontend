'use client'
import { useEffect, useState } from 'react'
import { 
    BarChart3, 
    TrendingUp, 
    TrendingDown, 
    IndianRupee, 
    Package, 
    Users, 
    ShoppingCart,
    Calendar,
    Filter,
    Download,
    RefreshCw,
    Eye,
    AlertCircle,
    CheckCircle
} from 'lucide-react'

export default function AnalysisPage() {
    const [timeFilter, setTimeFilter] = useState('THIS_MONTH')
    const [categoryFilter, setCategoryFilter] = useState('ALL')
    const [loading, setLoading] = useState(false)

    // Static analytics data
    const [analyticsData] = useState({
        overview: {
            totalRevenue: 156789.50,
            totalOrders: 2847,
            totalProducts: 156,
            totalCustomers: 1293,
            revenueGrowth: 12.5,
            ordersGrowth: 8.3,
            productsGrowth: 5.2,
            customersGrowth: 15.7
        },
        salesTrend: [
            { month: 'Jan', revenue: 12500, orders: 245 },
            { month: 'Feb', revenue: 15200, orders: 289 },
            { month: 'Mar', revenue: 18900, orders: 334 },
            { month: 'Apr', revenue: 16700, orders: 298 },
            { month: 'May', revenue: 21300, orders: 387 },
            { month: 'Jun', revenue: 19800, orders: 356 },
            { month: 'Jul', revenue: 23400, orders: 421 },
            { month: 'Aug', revenue: 25100, orders: 445 },
        ],
        topProducts: [
            { id: 1, name: 'Wireless Headphones', category: 'Electronics', sales: 1234, revenue: 98720, growth: 23.5 },
            { id: 2, name: 'Office Chair', category: 'Furniture', sales: 567, revenue: 56700, growth: 15.2 },
            { id: 3, name: 'Smartphone Case', category: 'Accessories', sales: 2341, revenue: 45680, growth: 8.7 },
            { id: 4, name: 'Bluetooth Speaker', category: 'Electronics', sales: 891, revenue: 42300, growth: 19.3 },
            { id: 5, name: 'Laptop Bag', category: 'Accessories', sales: 456, revenue: 28900, growth: -5.2 }
        ],
        categoryBreakdown: [
            { category: 'Electronics', revenue: 78450, percentage: 45.2, orders: 1245, growth: 18.5 },
            { category: 'Furniture', revenue: 52340, percentage: 30.1, orders: 678, growth: 12.3 },
            { category: 'Accessories', revenue: 42890, percentage: 24.7, orders: 924, growth: 7.8 }
        ],
        inventoryAnalysis: {
            totalItems: 156,
            inStock: 132,
            lowStock: 18,
            outOfStock: 6,
            totalValue: 245600,
            turnoverRate: 4.2,
            averageAge: 45
        },
        customerInsights: {
            newCustomers: 187,
            returningCustomers: 1106,
            retentionRate: 78.5,
            averageOrderValue: 87.50,
            customerLifetimeValue: 342.75
        },
        recentActivity: [
            { id: 1, type: 'order', description: 'New order #ORD-2024-1234', amount: 299.99, time: '2 minutes ago', status: 'success' },
            { id: 2, type: 'inventory', description: 'Low stock alert: Wireless Headphones', amount: null, time: '15 minutes ago', status: 'warning' },
            { id: 3, type: 'customer', description: 'New customer registration', amount: null, time: '32 minutes ago', status: 'info' },
            { id: 4, type: 'order', description: 'Order #ORD-2024-1233 completed', amount: 156.75, time: '1 hour ago', status: 'success' },
            { id: 5, type: 'inventory', description: 'Stock updated: Office Chair', amount: null, time: '2 hours ago', status: 'info' },
        ]
    })

    const handleRefresh = () => {
        setLoading(true)
        setTimeout(() => {
            setLoading(false)
        }, 1500)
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
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
            case 'warning':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
            case 'info':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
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
                                <BarChart3 className="w-7 h-7 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-black">Analytics Dashboard</h1>
                                <p className="text-base text-secondary mt-1">Monitor your business performance and insights</p>
                            </div>
                        </div>
                        <button
                            onClick={handleRefresh}
                            className="bg-primary hover:bg-accent text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all font-medium shadow-sm hover:shadow-md"
                        >
                            <RefreshCw className="w-4 h-4" />
                            Refresh
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Controls */}
                <div className="inventory-card p-6 mb-8 shadow-sm">
                    <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
                        <div className="flex flex-col sm:flex-row gap-4">
                            <select
                                value={timeFilter}
                                onChange={(e) => setTimeFilter(e.target.value)}
                                className="px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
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
                                className="px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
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
                    <div className="inventory-card p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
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
                            <p className="text-sm font-medium text-secondary mb-1">Total Revenue</p>
                            <p className="text-3xl font-bold text-foreground">₹{analyticsData.overview.totalRevenue.toLocaleString()}</p>
                        </div>
                    </div>

                    <div className="inventory-card p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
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
                            <p className="text-sm font-medium text-secondary mb-1">Total Orders</p>
                            <p className="text-3xl font-bold text-foreground">{analyticsData.overview.totalOrders.toLocaleString()}</p>
                        </div>
                    </div>

                    <div className="inventory-card p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center">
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
                            <p className="text-sm font-medium text-secondary mb-1">Total Products</p>
                            <p className="text-3xl font-bold text-foreground">{analyticsData.overview.totalProducts}</p>
                        </div>
                    </div>

                    <div className="inventory-card p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900 rounded-full flex items-center justify-center">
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
                            <p className="text-sm font-medium text-secondary mb-1">Total Customers</p>
                            <p className="text-3xl font-bold text-foreground">{analyticsData.overview.totalCustomers.toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    {/* Sales Trend Chart */}
                    <div className="inventory-card p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-foreground">Sales Trend</h3>
                            <div className="flex items-center gap-2 text-sm text-secondary">
                                <div className="w-3 h-3 bg-primary rounded-full"></div>
                                Revenue
                                <div className="w-3 h-3 bg-accent rounded-full ml-4"></div>
                                Orders
                            </div>
                        </div>
                        <div className="space-y-4">
                            {analyticsData.salesTrend.map((data, index) => (
                                <div key={index} className="flex items-center justify-between">
                                    <div className="flex items-center gap-4 flex-1">
                                        <span className="text-sm font-medium text-secondary w-8">{data.month}</span>
                                        <div className="flex-1 flex items-center gap-2">
                                            <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                                                <div 
                                                    className="h-full bg-primary rounded-full transition-all duration-300"
                                                    style={{ width: `${(data.revenue / 25100) * 100}%` }}
                                                ></div>
                                            </div>
                                            <span className="text-sm font-semibold text-foreground w-16 text-right">
                                                ₹{(data.revenue / 1000).toFixed(1)}k
                                            </span>
                                        </div>
                                    </div>
                                    <div className="ml-4 text-sm font-medium text-secondary">
                                        {data.orders} orders
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Category Breakdown */}
                    <div className="inventory-card p-6 shadow-sm">
                        <h3 className="text-xl font-bold text-foreground mb-6">Category Performance</h3>
                        <div className="space-y-6">
                            {analyticsData.categoryBreakdown.map((category, index) => (
                                <div key={index} className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-semibold text-foreground">{category.category}</span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-medium text-secondary">{category.percentage}%</span>
                                            <div className="flex items-center gap-1">
                                                {getGrowthIcon(category.growth)}
                                                <span className={`text-xs font-semibold ${getGrowthColor(category.growth)}`}>
                                                    {category.growth}%
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                                            <div 
                                                className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500"
                                                style={{ width: `${category.percentage}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between text-xs text-secondary">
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
                    <div className="lg:col-span-2 inventory-card p-6 shadow-sm">
                        <h3 className="text-xl font-bold text-foreground mb-6">Top Performing Products</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-border">
                                        <th className="text-left py-3 text-sm font-semibold text-secondary">Product</th>
                                        <th className="text-left py-3 text-sm font-semibold text-secondary">Sales</th>
                                        <th className="text-left py-3 text-sm font-semibold text-secondary">Revenue</th>
                                        <th className="text-left py-3 text-sm font-semibold text-secondary">Growth</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {analyticsData.topProducts.map((product, index) => (
                                        <tr key={product.id} className="hover:bg-muted/50 transition-colors">
                                            <td className="py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 bg-gradient-to-r from-primary to-accent text-white rounded-full flex items-center justify-center text-sm font-semibold">
                                                        {index + 1}
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-foreground text-sm">{product.name}</div>
                                                        <div className="text-xs text-secondary">{product.category}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 text-foreground font-medium">{product.sales}</td>
                                            <td className="py-4 text-foreground font-medium">₹{product.revenue.toLocaleString()}</td>
                                            <td className="py-4">
                                                <div className="flex items-center gap-1">
                                                    {getGrowthIcon(product.growth)}
                                                    <span className={`text-sm font-semibold ${getGrowthColor(product.growth)}`}>
                                                        {Math.abs(product.growth)}%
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
                    <div className="inventory-card p-6 shadow-sm">
                        <h3 className="text-xl font-bold text-foreground mb-6">Inventory Overview</h3>
                        <div className="space-y-6">
                            <div className="text-center">
                                <div className="text-3xl font-bold text-foreground mb-2">
                                    ₹{analyticsData.inventoryAnalysis.totalValue.toLocaleString()}
                                </div>
                                <div className="text-sm text-secondary">Total Inventory Value</div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                    <div className="text-2xl font-bold text-green-600 mb-1">
                                        {analyticsData.inventoryAnalysis.inStock}
                                    </div>
                                    <div className="text-xs text-green-700 dark:text-green-300">In Stock</div>
                                </div>
                                <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                                    <div className="text-2xl font-bold text-yellow-600 mb-1">
                                        {analyticsData.inventoryAnalysis.lowStock}
                                    </div>
                                    <div className="text-xs text-yellow-700 dark:text-yellow-300">Low Stock</div>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-secondary">Turnover Rate</span>
                                    <span className="text-sm font-semibold text-foreground">
                                        {analyticsData.inventoryAnalysis.turnoverRate}x
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-secondary">Avg. Age</span>
                                    <span className="text-sm font-semibold text-foreground">
                                        {analyticsData.inventoryAnalysis.averageAge} days
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-secondary">Out of Stock</span>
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
                    <div className="inventory-card p-6 shadow-sm">
                        <h3 className="text-xl font-bold text-foreground mb-6">Customer Insights</h3>
                        <div className="grid grid-cols-2 gap-6 mb-6">
                            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                <div className="text-2xl font-bold text-blue-600 mb-1">
                                    {analyticsData.customerInsights.newCustomers}
                                </div>
                                <div className="text-xs text-blue-700 dark:text-blue-300">New Customers</div>
                            </div>
                            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                <div className="text-2xl font-bold text-green-600 mb-1">
                                    {analyticsData.customerInsights.returningCustomers}
                                </div>
                                <div className="text-xs text-green-700 dark:text-green-300">Returning</div>
                            </div>
                        </div>
                        
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-secondary">Retention Rate</span>
                                <span className="text-sm font-bold text-green-600">
                                    {analyticsData.customerInsights.retentionRate}%
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-secondary">Avg. Order Value</span>
                                <span className="text-sm font-semibold text-foreground">
                                    ₹{analyticsData.customerInsights.averageOrderValue}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-secondary">Customer LTV</span>
                                <span className="text-sm font-semibold text-foreground">
                                    ₹{analyticsData.customerInsights.customerLifetimeValue}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="inventory-card p-6 shadow-sm">
                        <h3 className="text-xl font-bold text-foreground mb-6">Recent Activity</h3>
                        <div className="space-y-4">
                            {analyticsData.recentActivity.map((activity) => (
                                <div key={activity.id} className="flex items-start gap-4 p-4 hover:bg-muted/30 rounded-lg transition-colors">
                                    <div className="mt-1">
                                        {getActivityIcon(activity.type)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm font-medium text-foreground mb-1">
                                            {activity.description}
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs text-secondary">{activity.time}</span>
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