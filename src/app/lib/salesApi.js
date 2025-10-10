// app/lib/salesApi.js
import { getAuth } from '@/app/utils/auth'

const BASE_URL = process.env.NEXT_PUBLIC_API_URL

const getHeaders = () => {
  const { token } = getAuth()
  console.log('Sales API Auth Token:', token)
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

// Create a new sale
export const createSale = async (saleData) => {
  const res = await fetch(`${BASE_URL}/sales/create`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(saleData),
  })
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.message || 'Failed to create sale')
  }
  return await res.json()
}

// Get all sales
export const getAllSales = async (filters = {}) => {
  const params = new URLSearchParams()
  
  if (filters.warehouseId) params.append('warehouseId', filters.warehouseId)
  if (filters.startDate) params.append('startDate', filters.startDate)
  if (filters.endDate) params.append('endDate', filters.endDate)
  if (filters.status) params.append('status', filters.status)

  const queryString = params.toString()
  const url = `${BASE_URL}/sales/all${queryString ? `?${queryString}` : ''}`
  
  const res = await fetch(url, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Failed to fetch sales')
  return await res.json()
}

// Get sale by ID
export const getSaleById = async (id) => {
  const res = await fetch(`${BASE_URL}/sales/${id}`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Failed to fetch sale')
  return await res.json()
}

// Get sales statistics
export const getSalesStats = async (filters = {}) => {
  const params = new URLSearchParams()
  
  if (filters.warehouseId) params.append('warehouseId', filters.warehouseId)
  if (filters.startDate) params.append('startDate', filters.startDate)
  if (filters.endDate) params.append('endDate', filters.endDate)

  const queryString = params.toString()
  const url = `${BASE_URL}/sales/stats/summary${queryString ? `?${queryString}` : ''}`
  
  console.log('📊 Fetching stats from:', url)
  
  const res = await fetch(url, {
    headers: getHeaders(),
  })
  
  console.log('📊 Stats response status:', res.status)
  
  // Check if response is JSON
  const contentType = res.headers.get('content-type')
  if (!contentType || !contentType.includes('application/json')) {
    const text = await res.text()
    console.error('❌ Non-JSON response:', text.substring(0, 200))
    throw new Error('Server returned non-JSON response. Check if sales routes are registered.')
  }
  
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.message || 'Failed to fetch statistics')
  }
  
  return await res.json()
}

// Cancel sale (Admin/Manager only)
export const cancelSale = async (id, reason) => {
  const res = await fetch(`${BASE_URL}/sales/${id}/cancel`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify({ reason }),
  })
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.message || 'Failed to cancel sale')
  }
  return await res.json()
}