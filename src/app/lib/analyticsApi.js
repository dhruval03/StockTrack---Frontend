import { getAuth } from '@/app/utils/auth'

const BASE_URL = process.env.NEXT_PUBLIC_API_URL

const getHeaders = () => {
  const { token } = getAuth()
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

// Get complete analytics data (recommended - single API call)
export const fetchCompleteAnalytics = async (timeFilter = 'THIS_MONTH', categoryFilter = 'ALL') => {
  const res = await fetch(
    `${BASE_URL}/analytics/complete?timeFilter=${timeFilter}&categoryFilter=${categoryFilter}`,
    {
      headers: getHeaders(),
    }
  )
  if (!res.ok) throw new Error('Error fetching analytics data')
  return await res.json()
}

// Individual analytics endpoints (use if you need specific data only)
export const fetchOverviewAnalytics = async (timeFilter = 'THIS_MONTH', categoryFilter = 'ALL') => {
  const res = await fetch(
    `${BASE_URL}/analytics/overview?timeFilter=${timeFilter}&categoryFilter=${categoryFilter}`,
    {
      headers: getHeaders(),
    }
  )
  if (!res.ok) throw new Error('Error fetching overview analytics')
  return await res.json()
}

export const fetchSalesTrend = async (timeFilter = 'THIS_MONTH') => {
  const res = await fetch(
    `${BASE_URL}/analytics/sales-trend?timeFilter=${timeFilter}`,
    {
      headers: getHeaders(),
    }
  )
  if (!res.ok) throw new Error('Error fetching sales trend')
  return await res.json()
}

export const fetchTopProducts = async (categoryFilter = 'ALL', limit = 5) => {
  const res = await fetch(
    `${BASE_URL}/analytics/top-products?categoryFilter=${categoryFilter}&limit=${limit}`,
    {
      headers: getHeaders(),
    }
  )
  if (!res.ok) throw new Error('Error fetching top products')
  return await res.json()
}

export const fetchCategoryBreakdown = async () => {
  const res = await fetch(
    `${BASE_URL}/analytics/category-breakdown`,
    {
      headers: getHeaders(),
    }
  )
  if (!res.ok) throw new Error('Error fetching category breakdown')
  return await res.json()
}

export const fetchInventoryAnalysis = async () => {
  const res = await fetch(
    `${BASE_URL}/analytics/inventory-analysis`,
    {
      headers: getHeaders(),
    }
  )
  if (!res.ok) throw new Error('Error fetching inventory analysis')
  return await res.json()
}

export const fetchCustomerInsights = async (timeFilter = 'THIS_MONTH') => {
  const res = await fetch(
    `${BASE_URL}/analytics/customer-insights?timeFilter=${timeFilter}`,
    {
      headers: getHeaders(),
    }
  )
  if (!res.ok) throw new Error('Error fetching customer insights')
  return await res.json()
}

export const fetchRecentActivity = async (limit = 10) => {
  const res = await fetch(
    `${BASE_URL}/analytics/recent-activity?limit=${limit}`,
    {
      headers: getHeaders(),
    }
  )
  if (!res.ok) throw new Error('Error fetching recent activity')
  return await res.json()
}