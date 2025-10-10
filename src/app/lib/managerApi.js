// app/lib/managerApi.js
import { getAuth } from '@/app/utils/auth'

const BASE_URL = process.env.NEXT_PUBLIC_API_URL

const getHeaders = () => {
  const { token } = getAuth()
  console.log('Manager API Auth Token:', token)
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

// Get manager's team (staff members)
export const getMyTeam = async () => {
  const res = await fetch(`${BASE_URL}/manager/team`, {
    headers: getHeaders(),
  })
  
  console.log('👥 Team response status:', res.status)
  
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.message || 'Failed to fetch team')
  }
  
  return await res.json()
}

// Get manager's warehouses
export const getMyWarehouses = async () => {
  const res = await fetch(`${BASE_URL}/manager/warehouses`, {
    headers: getHeaders(),
  })
  
  console.log('🏢 Warehouses response status:', res.status)
  
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.message || 'Failed to fetch warehouses')
  }
  
  return await res.json()
}

// Get comprehensive dashboard stats
export const getManagerDashboardStats = async (filters = {}) => {
  const params = new URLSearchParams()
  
  if (filters.warehouseId) params.append('warehouseId', filters.warehouseId)
  if (filters.startDate) params.append('startDate', filters.startDate)
  if (filters.endDate) params.append('endDate', filters.endDate)

  const queryString = params.toString()
  const url = `${BASE_URL}/manager/dashboard/stats${queryString ? `?${queryString}` : ''}`
  
  console.log('📊 Fetching manager stats from:', url)
  
  const res = await fetch(url, {
    headers: getHeaders(),
  })
  
  console.log('📊 Manager stats response status:', res.status)
  
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.message || 'Failed to fetch dashboard stats')
  }
  
  return await res.json()
}

// Get team performance metrics
export const getTeamPerformance = async (filters = {}) => {
  const params = new URLSearchParams()
  
  if (filters.startDate) params.append('startDate', filters.startDate)
  if (filters.endDate) params.append('endDate', filters.endDate)

  const queryString = params.toString()
  const url = `${BASE_URL}/manager/team/performance${queryString ? `?${queryString}` : ''}`
  
  console.log('📈 Fetching team performance from:', url)
  
  const res = await fetch(url, {
    headers: getHeaders(),
  })
  
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.message || 'Failed to fetch team performance')
  }
  
  return await res.json()
}

// Get weekly trends
export const getWeeklyTrends = async () => {
  const res = await fetch(`${BASE_URL}/manager/trends/weekly`, {
    headers: getHeaders(),
  })
  
  console.log('📅 Weekly trends response status:', res.status)
  
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.message || 'Failed to fetch weekly trends')
  }
  
  return await res.json()
}

// Get pending transfer requests for manager's warehouses
export const getPendingTransfers = async () => {
  const res = await fetch(`${BASE_URL}/manager/transfers/pending`, {
    headers: getHeaders(),
  })
  
  console.log('🔄 Pending transfers response status:', res.status)
  
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.message || 'Failed to fetch pending transfers')
  }
  
  return await res.json()
}

// Get recent activities (sales, transfers, inventory changes)
export const getRecentActivities = async (limit = 10) => {
  const res = await fetch(`${BASE_URL}/manager/activities/recent?limit=${limit}`, {
    headers: getHeaders(),
  })
  
  console.log('📋 Recent activities response status:', res.status)
  
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.message || 'Failed to fetch recent activities')
  }
  
  return await res.json()
}

// Get low stock alerts for manager's warehouses
export const getLowStockAlerts = async () => {
  const res = await fetch(`${BASE_URL}/manager/inventory/low-stock`, {
    headers: getHeaders(),
  })
  
  console.log('⚠️ Low stock alerts response status:', res.status)
  
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.message || 'Failed to fetch low stock alerts')
  }
  
  return await res.json()
}