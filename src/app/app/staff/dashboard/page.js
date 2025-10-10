'use client';
import React, { useState, useEffect } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts'
import {
  Package, Users, ShoppingCart, Bell, Search,
  IndianRupee, TrendingUp, CreditCard, Wallet, RefreshCw,
  Plus, Eye, Filter, Calendar, Loader2
} from 'lucide-react'
import { useRouter } from 'next/navigation';
import { getAllSales, getSalesStats } from '@/app/lib/salesApi';

export default function SalesStaffDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [salesStats, setSalesStats] = useState({
    totalSales: 0,
    totalRevenue: 0,
    totalItemsSold: 0,
    averageTransaction: 0
  });

  const [recentSales, setRecentSales] = useState([]);
  const [topSellingItems, setTopSellingItems] = useState([]);
  const [hourlySalesData, setHourlySalesData] = useState([]);
  const [weeklySalesData, setWeeklySalesData] = useState([]);
  const [paymentMethodData, setPaymentMethodData] = useState([]);

  // Fetch sales statistics
  const fetchSalesStatistics = async () => {
    try {
      setStatsLoading(true);
      
      // Get today's date range
      const today = new Date();
      const startOfToday = new Date(today.setHours(0, 0, 0, 0));
      const endOfToday = new Date(today.setHours(23, 59, 59, 999));

      // Fetch today's stats
      const todayStats = await getSalesStats({
        startDate: startOfToday.toISOString(),
        endDate: endOfToday.toISOString()
      });

      // Calculate average transaction
      const avgTransaction = todayStats.totalSales > 0 
        ? todayStats.totalRevenue / todayStats.totalSales 
        : 0;

      setSalesStats({
        totalSales: todayStats.totalSales || 0,
        totalRevenue: todayStats.totalRevenue || 0,
        totalItemsSold: todayStats.totalItemsSold || 0,
        averageTransaction: avgTransaction
      });

      setStatsLoading(false);
    } catch (err) {
      console.error('Error fetching sales stats:', err);
      setStatsLoading(false);
    }
  };

  // Fetch recent sales
  const fetchRecentSales = async () => {
    try {
      setLoading(true);
      const sales = await getAllSales({ status: 'COMPLETED' });
      
      // Take only the 10 most recent sales
      const recent = sales.slice(0, 10).map(sale => ({
        id: sale.id,
        orderId: sale.saleNumber,
        customer: sale.customerName || 'Walk-in Customer',
        items: sale.items?.length || 0,
        total: parseFloat(sale.total),
        payment: sale.paymentMethod.toLowerCase(),
        time: formatTimeAgo(sale.createdAt),
        rawDate: sale.createdAt
      }));

      setRecentSales(recent);
      
      // Process data for charts
      processTopSellingItems(sales);
      processHourlySalesData(sales);
      processWeeklySalesData(sales);
      processPaymentMethodData(sales);
      
      setLoading(false);
    } catch (err) {
      console.error('Error fetching sales:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  // Process top selling items
  const processTopSellingItems = (sales) => {
    const itemMap = new Map();
    
    sales.forEach(sale => {
      sale.items?.forEach(item => {
        const key = item.inventoryId;
        if (itemMap.has(key)) {
          const existing = itemMap.get(key);
          existing.unitsSold += item.quantity;
          existing.revenue += parseFloat(item.totalPrice);
        } else {
          itemMap.set(key, {
            id: item.inventoryId,
            name: item.inventory?.name || 'Unknown Product',
            sku: item.inventory?.sku || 'N/A',
            unitsSold: item.quantity,
            revenue: parseFloat(item.totalPrice),
            stock: 0 // This would need to come from inventory API
          });
        }
      });
    });

    const sorted = Array.from(itemMap.values())
      .sort((a, b) => b.unitsSold - a.unitsSold)
      .slice(0, 6);
    
    setTopSellingItems(sorted);
  };

  // Process hourly sales data for today
  const processHourlySalesData = (sales) => {
    const today = new Date().toDateString();
    const hourlyMap = new Map();

    // Initialize hours from 9 AM to current hour
    const currentHour = new Date().getHours();
    for (let h = 9; h <= currentHour; h++) {
      const hour = h > 12 ? `${h - 12} PM` : `${h} AM`;
      hourlyMap.set(h, { hour, sales: 0 });
    }

    sales.forEach(sale => {
      const saleDate = new Date(sale.createdAt);
      if (saleDate.toDateString() === today) {
        const hour = saleDate.getHours();
        if (hourlyMap.has(hour)) {
          const data = hourlyMap.get(hour);
          data.sales += parseFloat(sale.total);
        }
      }
    });

    setHourlySalesData(Array.from(hourlyMap.values()));
  };

  // Process weekly sales data
  const processWeeklySalesData = (sales) => {
    const weekMap = new Map();
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    // Initialize last 7 days
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayName = days[date.getDay()];
      weekMap.set(date.toDateString(), {
        day: dayName,
        sales: 0,
        transactions: 0
      });
    }

    sales.forEach(sale => {
      const saleDate = new Date(sale.createdAt).toDateString();
      if (weekMap.has(saleDate)) {
        const data = weekMap.get(saleDate);
        data.sales += parseFloat(sale.total);
        data.transactions += 1;
      }
    });

    setWeeklySalesData(Array.from(weekMap.values()));
  };

  // Process payment method data
  const processPaymentMethodData = (sales) => {
    const paymentMap = {
      card: 0,
      cash: 0,
      upi: 0
    };

    sales.forEach(sale => {
      const method = sale.paymentMethod.toLowerCase();
      if (paymentMap.hasOwnProperty(method)) {
        paymentMap[method]++;
      }
    });

    const total = Object.values(paymentMap).reduce((a, b) => a + b, 0);
    
    if (total > 0) {
      setPaymentMethodData([
        { 
          name: 'Card', 
          value: Math.round((paymentMap.card / total) * 100), 
          color: '#6366f1' 
        },
        { 
          name: 'Cash', 
          value: Math.round((paymentMap.cash / total) * 100), 
          color: '#10b981' 
        },
        { 
          name: 'UPI', 
          value: Math.round((paymentMap.upi / total) * 100), 
          color: '#f59e0b' 
        }
      ]);
    }
  };

  // Format time ago
  const formatTimeAgo = (date) => {
    const now = new Date();
    const saleDate = new Date(date);
    const diffMs = now - saleDate;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  const getPaymentIcon = (payment) => {
    switch (payment) {
      case 'card':
        return <CreditCard className="w-3 h-3" />
      case 'cash':
        return <IndianRupee className="w-3 h-3" />
      case 'upi':
        return <Wallet className="w-3 h-3" />
      default:
        return <IndianRupee className="w-3 h-3" />
    }
  };

  const handleAddSales = () => {
    router.push('/app/staff/sales');
  };

  const handleRefresh = () => {
    fetchSalesStatistics();
    fetchRecentSales();
  };

  useEffect(() => {
    fetchSalesStatistics();
    fetchRecentSales();
  }, []);

  if (loading && statsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="bg-white rounded-xl p-8 shadow-lg max-w-md">
          <div className="text-red-600 text-center mb-4">
            <p className="text-lg font-semibold">Error Loading Data</p>
            <p className="text-sm mt-2">{error}</p>
          </div>
          <button 
            onClick={handleRefresh}
            className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-white p-3 rounded-xl shadow-sm">
                <ShoppingCart className="w-7 h-7 text-indigo-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-black">Sales Dashboard</h1>
                <p className="text-base text-gray-600 mt-1">Track your sales performance and revenue</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button 
                onClick={handleAddSales} 
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all shadow-sm flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>New Sale</span>
              </button>
              <button 
                onClick={handleRefresh}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
                disabled={loading || statsLoading}
              >
                <RefreshCw className={`w-5 h-5 ${(loading || statsLoading) ? 'animate-spin' : ''}`} />
              </button>
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                <Bell className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Sales Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border-l-4 border-emerald-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Sales Today</p>
                {statsLoading ? (
                  <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
                ) : (
                  <>
                    <p className="text-3xl font-bold text-gray-900">{salesStats.totalSales}</p>
                  </>
                )}
              </div>
              <ShoppingCart className="w-10 h-10 text-emerald-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border-l-4 border-teal-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Revenue Today</p>
                {statsLoading ? (
                  <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
                ) : (
                  <>
                    <p className="text-3xl font-bold text-gray-900">₹{salesStats.totalRevenue.toFixed(2)}</p>
                  </>
                )}
              </div>
              <IndianRupee className="w-10 h-10 text-teal-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border-l-4 border-amber-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Avg Transaction</p>
                {statsLoading ? (
                  <Loader2 className="w-8 h-8 text-amber-600 animate-spin" />
                ) : (
                  <>
                    <p className="text-3xl font-bold text-gray-900">₹{salesStats.averageTransaction.toFixed(2)}</p>
                  </>
                )}
              </div>
              <TrendingUp className="w-10 h-10 text-amber-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border-l-4 border-rose-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Items Sold</p>
                {statsLoading ? (
                  <Loader2 className="w-8 h-8 text-rose-600 animate-spin" />
                ) : (
                  <>
                    <p className="text-3xl font-bold text-gray-900">{salesStats.totalItemsSold}</p>
                  </>
                )}
              </div>
              <Package className="w-10 h-10 text-rose-600" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Weekly Sales Chart */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Weekly Sales Trend</h3>
            </div>
            {weeklySalesData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={weeklySalesData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="day" className="text-sm" />
                  <YAxis className="text-sm" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Line type="monotone" dataKey="sales" stroke="#14b8a6" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-gray-500">
                No sales data available
              </div>
            )}
          </div>

          {/* Hourly Sales Chart */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Today's Sales by Hour</h3>
            </div>
            {hourlySalesData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={hourlySalesData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="hour" className="text-sm" />
                  <YAxis className="text-sm" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Bar dataKey="sales" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-gray-500">
                No sales data for today
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Top Selling Items */}
          <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Top Selling Items</h3>
            </div>
            {topSellingItems.length > 0 ? (
              <div className="space-y-3">
                {topSellingItems.map((item, index) => (
                  <div key={item.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-all">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-lg flex items-center justify-center text-sm font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{item.name}</div>
                        <div className="text-sm text-gray-600">{item.sku}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-gray-900">₹{item.revenue.toFixed(2)}</div>
                      <div className="text-sm text-gray-600">{item.unitsSold} units</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No top selling items data available
              </div>
            )}
          </div>

          {/* Payment Methods */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Payment Methods</h3>
            </div>
            {paymentMethodData.length > 0 && paymentMethodData.some(p => p.value > 0) ? (
              <>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={paymentMethodData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {paymentMethodData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-4 space-y-2">
                  {paymentMethodData.map((method) => (
                    <div key={method.name} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: method.color }}></div>
                        <span className="text-sm text-gray-700">{method.name}</span>
                      </div>
                      <span className="text-sm font-semibold text-gray-900">{method.value}%</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-gray-500">
                No payment data available
              </div>
            )}
          </div>
        </div>

        {/* Recent Sales */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">Recent Sales</h3>
          </div>
          {recentSales.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Order ID</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Customer</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Items</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Total</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Payment</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Time</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentSales.map((sale) => (
                    <tr key={sale.id} className="border-b border-gray-100 hover:bg-gray-50 transition-all">
                      <td className="py-3 px-4">
                        <span className="font-medium text-indigo-600">{sale.orderId}</span>
                      </td>
                      <td className="py-3 px-4 text-gray-900">{sale.customer}</td>
                      <td className="py-3 px-4 text-gray-600">{sale.items} items</td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-gray-900">₹{sale.total.toFixed(2)}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center space-x-1 px-2 py-1 bg-gray-100 rounded-md text-xs font-medium text-gray-700">
                          {getPaymentIcon(sale.payment)}
                          <span className="capitalize">{sale.payment}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">{sale.time}</td>
                      <td className="py-3 px-4">
                        <button className="p-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-all">
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No recent sales found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}