'use client';
import React, { useState, useEffect } from 'react';
import { Toaster, toast } from 'sonner';
import {
  ShoppingCart, Search, Plus, Minus, Trash2, Package,
  CreditCard, IndianRupee, Percent, Barcode,
  Check, XCircle, RotateCcw, RefreshCw, Loader2, AlertCircle
} from 'lucide-react';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Get auth headers
const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
};

export default function StaffSalesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState('percentage');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [salesHistory, setSalesHistory] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [warehouses, setWarehouses] = useState([]);
  const [processingCheckout, setProcessingCheckout] = useState(false);
  
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    email: '',
    address: ''
  });

  // Fetch warehouses on mount
  useEffect(() => {
    fetchWarehouses();
  }, []);

  // Fetch products when warehouse is selected
  useEffect(() => {
    if (selectedWarehouse) {
      fetchInventoryData();
      fetchCategories();
    }
  }, [selectedWarehouse]);

  const fetchWarehouses = async () => {
    try {
      const res = await fetch(`${BASE_URL}/warehouse/all`, {
        headers: getHeaders(),
      });
      
      if (!res.ok) {
        // If warehouse endpoint doesn't exist, create a default warehouse
        console.warn('Warehouse endpoint not available, using default');
        const defaultWarehouse = { id: 1, name: 'Main Warehouse', location: 'Default Location' };
        setWarehouses([defaultWarehouse]);
        setSelectedWarehouse(defaultWarehouse.id);
        return;
      }
      
      const data = await res.json();
      
      if (!data || data.length === 0) {
        // Create default warehouse if none exist
        const defaultWarehouse = { id: 1, name: 'Main Warehouse', location: 'Default Location' };
        setWarehouses([defaultWarehouse]);
        setSelectedWarehouse(defaultWarehouse.id);
        toast.info('Using default warehouse');
        return;
      }
      
      setWarehouses(data);
      
      // Auto-select first warehouse if available
      if (data.length > 0 && !selectedWarehouse) {
        setSelectedWarehouse(data[0].id);
      }
    } catch (err) {
      console.error('Warehouse fetch error:', err);
      // Use default warehouse on error
      const defaultWarehouse = { id: 1, name: 'Main Warehouse', location: 'Default Location' };
      setWarehouses([defaultWarehouse]);
      setSelectedWarehouse(defaultWarehouse.id);
      toast.warning('Using default warehouse', {
        description: 'Could not connect to server'
      });
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${BASE_URL}/category/all`, {
        headers: getHeaders(),
      });
      
      if (!res.ok) throw new Error('Failed to fetch categories');
      
      const data = await res.json();
      const activeCategories = data.filter(cat => cat.status);
      
      // Format categories for UI
      const formattedCategories = [
        { id: 'all', name: 'All Products', icon: '📦' },
        ...activeCategories.map(cat => ({
          id: cat.id,
          name: cat.name,
          icon: getCategoryIcon(cat.name)
        }))
      ];
      
      setCategories(formattedCategories);
    } catch (err) {
      console.error('Error fetching categories:', err);
      // Use default categories if fetch fails
      setCategories([
        { id: 'all', name: 'All Products', icon: '📦' },
        { id: 'mobiles', name: 'Mobiles', icon: '📱' },
        { id: 'audio', name: 'Audio', icon: '🎧' },
        { id: 'accessories', name: 'Accessories', icon: '🔌' }
      ]);
    }
  };

  const getCategoryIcon = (categoryName) => {
    const iconMap = {
      'mobiles': '📱',
      'mobile': '📱',
      'audio': '🎧',
      'accessories': '🔌',
      'wearables': '⌚',
      'tablets': '📱',
      'tablet': '📱',
      'computers': '💻',
      'laptop': '💻'
    };
    
    const key = categoryName.toLowerCase();
    return iconMap[key] || '📦';
  };

  const fetchInventoryData = async () => {
    if (!selectedWarehouse) return;
    
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/inventory/warehouse/${selectedWarehouse}`, {
        headers: getHeaders(),
      });
      
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: Failed to fetch inventory`);
      }
      
      const data = await res.json();
      
      if (!data || data.length === 0) {
        toast.info('No inventory found in this warehouse', {
          description: 'Add products to get started'
        });
        setProducts([]);
        setLoading(false);
        return;
      }
      
      // Transform backend data to match frontend format
      const transformedProducts = data.map(item => ({
        id: item.inventory.id,
        name: item.inventory.name,
        brand: item.inventory.brand || 'Generic',
        category: item.inventory.categoryId,
        categoryName: item.inventory.category?.name?.toLowerCase() || 'other',
        categoryId: item.inventory.categoryId,
        sku: item.inventory.sku,
        price: parseFloat(item.inventory.sellingPrice),
        purchasePrice: parseFloat(item.inventory.purchasePrice),
        stock: item.quantity,
        warehouseInventoryId: item.id,
        warehouseId: item.warehouseId,
        image: getCategoryIcon(item.inventory.category?.name || ''),
        description: item.inventory.description || 'No description available',
        unit: item.inventory.unit || 'pcs',
        color: item.inventory.color || null,
        storage: item.inventory.storage || null,
        ram: item.inventory.ram || null,
        size: item.inventory.size || null,
        capacity: item.inventory.capacity || null,
      }));
      
      setProducts(transformedProducts);
      toast.success(`Loaded ${transformedProducts.length} products`);
      setLoading(false);
    } catch (err) {
      console.error('Inventory fetch error:', err);
      toast.error('Failed to load inventory', {
        description: err.message || 'Please check your connection and try again'
      });
      setLoading(false);
      setProducts([]);
    }
  };

  const addToCart = (product) => {
    const currentProduct = products.find(p => p.id === product.id);
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
      if (existingItem.quantity < currentProduct.stock) {
        setCart(cart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        ));
        toast.success(`Added ${product.name} to cart`, {
          description: `Quantity: ${existingItem.quantity + 1}`
        });
      } else {
        toast.error('Insufficient stock', {
          description: `Only ${currentProduct.stock} units available`
        });
      }
    } else {
      if (currentProduct.stock > 0) {
        setCart([...cart, { ...product, quantity: 1 }]);
        toast.success(`${product.name} added to cart`, {
          description: 'Item added successfully'
        });
      } else {
        toast.error('Out of stock', {
          description: 'This product is currently unavailable'
        });
      }
    }
  };

  const updateQuantity = (productId, newQuantity) => {
    const product = products.find(p => p.id === productId);
    
    if (newQuantity === 0) {
      removeFromCart(productId);
    } else if (newQuantity <= product.stock) {
      setCart(cart.map(item =>
        item.id === productId
          ? { ...item, quantity: newQuantity }
          : item
      ));
    } else {
      toast.error('Insufficient stock', {
        description: `Only ${product.stock} units available`
      });
    }
  };

  const removeFromCart = (productId) => {
    const item = cart.find(i => i.id === productId);
    setCart(cart.filter(item => item.id !== productId));
    toast.info(`${item.name} removed from cart`);
  };

  const clearCart = () => {
    if (cart.length > 0) {
      setCart([]);
      setDiscount(0);
      setCustomerInfo({ name: '', phone: '', email: '', address: '' });
    }
  };

  const calculateSubtotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const calculateDiscount = () => {
    const subtotal = calculateSubtotal();
    if (discountType === 'percentage') {
      return (subtotal * discount) / 100;
    }
    return discount;
  };

  const calculateTax = () => {
    const subtotal = calculateSubtotal();
    const discountAmount = calculateDiscount();
    return (subtotal - discountAmount) * 0.18; // 18% GST
  };

  const calculateTotal = () => {
    return calculateSubtotal() - calculateDiscount() + calculateTax();
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error('Cart is empty', {
        description: 'Add products to proceed with checkout'
      });
      return;
    }
    setShowCheckout(true);
  };

  const completeSale = async () => {
    if (!selectedWarehouse) {
      toast.error('No warehouse selected', {
        description: 'Please select a warehouse first'
      });
      return;
    }

    setProcessingCheckout(true);
    
    try {
      // Prepare sale data for backend
      const saleData = {
        warehouseId: selectedWarehouse,
        items: cart.map(item => ({
          inventoryId: item.id,
          quantity: item.quantity,
          unitPrice: item.price,
          totalPrice: item.price * item.quantity
        })),
        subtotal: calculateSubtotal(),
        discount: calculateDiscount(),
        discountType: discountType,
        discountValue: discount,
        tax: calculateTax(),
        total: calculateTotal(),
        paymentMethod,
        customerName: customerInfo.name || null,
        customerPhone: customerInfo.phone || null,
        customerEmail: customerInfo.email || null,
        customerAddress: customerInfo.address || null,
        remarks: `Sale completed via POS terminal`
      };

      // TODO: Uncomment when backend endpoint is ready
      // const res = await fetch(`${BASE_URL}/sales/create`, {
      //   method: 'POST',
      //   headers: getHeaders(),
      //   body: JSON.stringify(saleData),
      // });

      // if (!res.ok) {
      //   const error = await res.json();
      //   throw new Error(error.message || 'Failed to complete sale');
      // }

      // const result = await res.json();
      
      // Simulate success for now (remove when backend is ready)
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast.success('Sale completed successfully!', {
        description: `Total: ₹${calculateTotal().toLocaleString('en-IN', {maximumFractionDigits: 2})} | Payment: ${paymentMethod.toUpperCase()}`,
        duration: 5000
      });
      
      // Add to local sales history
      setSalesHistory(prev => [{
        id: Date.now(),
        items: cart.map(item => ({
          ...item,
          soldAt: new Date().toISOString()
        })),
        subtotal: calculateSubtotal(),
        discount: calculateDiscount(),
        tax: calculateTax(),
        total: calculateTotal(),
        paymentMethod,
        customer: customerInfo,
        timestamp: new Date().toISOString()
      }, ...prev]);
      
      // Refresh inventory to reflect updated stock
      await fetchInventoryData();
      
      // Reset form
      clearCart();
      setShowCheckout(false);
      setShowCustomerForm(false);
      setPaymentMethod('cash');
      
    } catch (err) {
      toast.error('Failed to complete sale', {
        description: err.message
      });
    } finally {
      setProcessingCheckout(false);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.brand.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const salesStats = {
    cartItems: cart.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: calculateSubtotal(),
    discount: calculateDiscount(),
    total: calculateTotal(),
    totalSales: salesHistory.length,
    totalRevenue: salesHistory.reduce((sum, sale) => sum + sale.total, 0)
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50">
      
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-indigo-100 rounded-lg shadow-sm">
                <ShoppingCart className="w-7 h-7 text-indigo-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-black">Sales Terminal</h1>
                <p className="text-base text-gray-600 mt-1">Process customer purchases and manage sales</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-600">Current Sale</p>
                <p className="text-2xl font-bold text-indigo-600">₹{salesStats.total.toLocaleString('en-IN', {maximumFractionDigits: 2})}</p>
              </div>
              <button
                onClick={fetchInventoryData}
                disabled={loading}
                className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all disabled:opacity-50"
                title="Refresh Inventory"
              >
                <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Warehouse Selection */}
          {warehouses.length > 0 && (
            <div className="mt-4 flex items-center space-x-3">
              <label className="text-sm font-medium text-gray-700">Warehouse:</label>
              <select
                value={selectedWarehouse || ''}
                onChange={(e) => setSelectedWarehouse(parseInt(e.target.value))}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                {warehouses.map(wh => (
                  <option key={wh.id} value={wh.id}>
                    {wh.name} - {wh.location}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Sales Stats Bar */}
          {salesHistory.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-4">
              <div className="bg-green-50 rounded-lg p-3">
                <p className="text-xs text-green-600 font-medium">Total Sales</p>
                <p className="text-xl font-bold text-green-700">{salesStats.totalSales}</p>
              </div>
              <div className="bg-blue-50 rounded-lg p-3">
                <p className="text-xs text-blue-600 font-medium">Total Revenue</p>
                <p className="text-xl font-bold text-blue-700">₹{salesStats.totalRevenue.toLocaleString('en-IN', {maximumFractionDigits: 0})}</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-3">
                <p className="text-xs text-purple-600 font-medium">Items Sold</p>
                <p className="text-xl font-bold text-purple-700">{salesHistory.reduce((sum, sale) => sum + sale.items.reduce((s, i) => s + i.quantity, 0), 0)}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Section - Products */}
          <div className="lg:col-span-2 space-y-6">
            {/* Search and Filters */}
            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-sm border border-gray-200/50">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search products by name, brand or SKU..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
                <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all flex items-center space-x-2">
                  <Barcode className="w-4 h-4" />
                  <span>Scan Barcode</span>
                </button>
              </div>

              {/* Category Filters */}
              {categories.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {categories.map(category => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`px-4 py-2 rounded-lg transition-all flex items-center space-x-2 ${
                        selectedCategory === category.id
                          ? 'bg-indigo-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <span>{category.icon}</span>
                      <span className="text-sm font-medium">{category.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Loading State */}
            {loading && (
              <div className="bg-white/80 backdrop-blur-sm rounded-xl p-12 shadow-sm border border-gray-200/50 text-center">
                <Loader2 className="w-16 h-16 text-indigo-600 mx-auto mb-4 animate-spin" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Loading inventory...</h3>
                <p className="text-gray-600">Please wait while we fetch the products</p>
              </div>
            )}

            {/* No Warehouse Selected */}
            {!loading && !selectedWarehouse && (
              <div className="bg-white/80 backdrop-blur-sm rounded-xl p-12 shadow-sm border border-gray-200/50 text-center">
                <AlertCircle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Warehouse Selected</h3>
                <p className="text-gray-600">Please select a warehouse to view inventory</p>
              </div>
            )}

            {/* Products Grid */}
            {!loading && selectedWarehouse && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredProducts.map(product => (
                  <div
                    key={product.id}
                    className={`bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-sm border border-gray-200/50 hover:shadow-md transition-all ${
                      product.stock === 0 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                    }`}
                    onClick={() => product.stock > 0 && addToCart(product)}
                  >
                    <div className="flex items-start space-x-4">
                      <div className="text-4xl">{product.image}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-1">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900">{product.name}</h3>
                            <p className="text-xs text-gray-500 font-medium">{product.brand}</p>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-full font-medium whitespace-nowrap ml-2 ${
                            product.stock === 0 ? 'bg-gray-100 text-gray-700' :
                            product.stock > 50 ? 'bg-green-100 text-green-700' :
                            product.stock > 10 ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {product.stock === 0 ? 'Out of Stock' : `${product.stock} in stock`}
                          </span>
                        </div>
                        
                        <div className="flex flex-wrap gap-1 mb-2">
                          {product.color && (
                            <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-700 rounded">
                              {product.color}
                            </span>
                          )}
                          {product.storage && (
                            <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded">
                              {product.storage}
                            </span>
                          )}
                          {product.ram && (
                            <span className="text-xs px-2 py-0.5 bg-purple-100 text-purple-700 rounded">
                              {product.ram} RAM
                            </span>
                          )}
                          {product.size && (
                            <span className="text-xs px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded">
                              {product.size}
                            </span>
                          )}
                          {product.capacity && (
                            <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded">
                              {product.capacity}
                            </span>
                          )}
                        </div>
                        
                        <p className="text-xs text-gray-600 mb-2 line-clamp-2">{product.description}</p>
                        
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-lg font-bold text-indigo-600">₹{product.price.toLocaleString('en-IN')}</p>
                            <p className="text-xs text-gray-500">SKU: {product.sku}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading && filteredProducts.length === 0 && selectedWarehouse && (
              <div className="bg-white/80 backdrop-blur-sm rounded-xl p-12 shadow-sm border border-gray-200/50 text-center">
                <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-600">Try adjusting your search or filters.</p>
              </div>
            )}
          </div>

          {/* Right Section - Cart */}
          <div className="space-y-6">
            {/* Cart Items */}
            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-sm border border-gray-200/50">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Shopping Cart</h2>
                {cart.length > 0 && (
                  <button
                    onClick={clearCart}
                    className="text-red-600 hover:text-red-700 text-sm font-medium flex items-center space-x-1"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingCart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Cart is empty</p>
                  <p className="text-sm text-gray-500 mt-1">Add products to start a sale</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {cart.map(item => (
                    <div key={item.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <div className="text-2xl">{item.image}</div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 text-sm">{item.name}</p>
                        <div className="flex items-center gap-2 flex-wrap mt-1">
                          <p className="text-xs text-gray-500">{item.brand}</p>
                          {item.color && <span className="text-xs text-gray-400">• {item.color}</span>}
                          {item.storage && <span className="text-xs text-gray-400">• {item.storage}</span>}
                        </div>
                        <p className="text-sm text-gray-600 mt-1">₹{item.price.toLocaleString('en-IN')}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            updateQuantity(item.id, item.quantity - 1);
                          }}
                          className="p-1 bg-white border border-gray-300 rounded hover:bg-gray-100"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            updateQuantity(item.id, item.quantity + 1);
                          }}
                          className="p-1 bg-white border border-gray-300 rounded hover:bg-gray-100"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFromCart(item.id);
                          }}
                          className="p-1 text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Discount Section */}
            {cart.length > 0 && (
              <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-sm border border-gray-200/50">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Apply Discount</h3>
                <div className="flex gap-2 mb-3">
                  <button
                    onClick={() => setDiscountType('percentage')}
                    className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      discountType === 'percentage'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    <Percent className="w-4 h-4 inline mr-1" />
                    Percentage
                  </button>
                  <button
                    onClick={() => setDiscountType('fixed')}
                    className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      discountType === 'fixed'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    <IndianRupee className="w-4 h-4 inline mr-1" />
                    Fixed
                  </button>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max={discountType === 'percentage' ? 100 : calculateSubtotal()}
                    value={discount}
                    onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder={`Enter ${discountType} discount`}
                  />
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                    {discountType === 'percentage' ? '%' : '₹'}
                  </span>
                </div>
              </div>
            )}

            {/* Customer Info */}
            {cart.length > 0 && (
              <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-sm border border-gray-200/50">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Customer Info</h3>
                  <button
                    onClick={() => setShowCustomerForm(!showCustomerForm)}
                    className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                  >
                    {showCustomerForm ? 'Hide' : 'Add'}
                  </button>
                </div>
                
                {showCustomerForm && (
                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="Customer Name"
                      value={customerInfo.name}
                      onChange={(e) => setCustomerInfo({...customerInfo, name: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                    <input
                      type="tel"
                      placeholder="Phone Number"
                      value={customerInfo.phone}
                      onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                    <input
                      type="email"
                      placeholder="Email (Optional)"
                      value={customerInfo.email}
                      onChange={(e) => setCustomerInfo({...customerInfo, email: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Summary */}
            {cart.length > 0 && (
              <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-sm border border-gray-200/50">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal ({salesStats.cartItems} items)</span>
                    <span className="font-medium">₹{calculateSubtotal().toLocaleString('en-IN', {maximumFractionDigits: 2})}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">
                        Discount {discountType === 'percentage' ? `(${discount}%)` : ''}
                      </span>
                      <span className="font-medium text-green-600">-₹{calculateDiscount().toLocaleString('en-IN', {maximumFractionDigits: 2})}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">GST (18%)</span>
                    <span className="font-medium">₹{calculateTax().toLocaleString('en-IN', {maximumFractionDigits: 2})}</span>
                  </div>
                  <div className="pt-3 border-t border-gray-200">
                    <div className="flex justify-between">
                      <span className="text-lg font-bold text-gray-900">Total</span>
                      <span className="text-2xl font-bold text-indigo-600">₹{calculateTotal().toLocaleString('en-IN', {maximumFractionDigits: 2})}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full mt-6 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-all font-semibold flex items-center justify-center space-x-2"
                >
                  <CreditCard className="w-5 h-5" />
                  <span>Proceed to Payment</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CreditCard className="w-8 h-8 text-indigo-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Complete Payment</h2>
              <p className="text-3xl font-bold text-indigo-600">₹{calculateTotal().toLocaleString('en-IN', {maximumFractionDigits: 2})}</p>
              <p className="text-sm text-gray-500 mt-2">{salesStats.cartItems} items</p>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setPaymentMethod('cash')}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      paymentMethod === 'cash'
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <IndianRupee className="w-6 h-6 mx-auto mb-1" />
                    <span className="text-xs font-medium">Cash</span>
                  </button>
                  <button
                    onClick={() => setPaymentMethod('card')}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      paymentMethod === 'card'
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <CreditCard className="w-6 h-6 mx-auto mb-1" />
                    <span className="text-xs font-medium">Card</span>
                  </button>
                  <button
                    onClick={() => setPaymentMethod('upi')}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      paymentMethod === 'upi'
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <svg className="w-6 h-6 mx-auto mb-1" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                    </svg>
                    <span className="text-xs font-medium">UPI</span>
                  </button>
                </div>
              </div>

              {/* Sale Summary */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Summary</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal:</span>
                    <span>₹{calculateSubtotal().toLocaleString('en-IN', {maximumFractionDigits: 2})}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount:</span>
                      <span>-₹{calculateDiscount().toLocaleString('en-IN', {maximumFractionDigits: 2})}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">GST (18%):</span>
                    <span>₹{calculateTax().toLocaleString('en-IN', {maximumFractionDigits: 2})}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowCheckout(false)}
                disabled={processingCheckout}
                className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all font-semibold disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={completeSale}
                disabled={processingCheckout}
                className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all font-semibold flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {processingCheckout ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-5 h-5" />
                    <span>Complete Sale</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}