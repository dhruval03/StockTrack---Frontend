import { getAuth } from '@/app/utils/auth'

const BASE_URL = process.env.NEXT_PUBLIC_API_URL

const getHeaders = () => {
  const { token } = getAuth()
  console.log('Auth Token:', token)
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

// Category APIs
export const fetchAllCategories = async () => {
  const res = await fetch(`${BASE_URL}/category/all`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Error fetching categories')
  return await res.json()
}

export const createCategory = async (data) => {
  const res = await fetch(`${BASE_URL}/category/add`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to create category')
  return await res.json()
}

export const updateCategory = async (id, data) => {
  const res = await fetch(`${BASE_URL}/category/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to update category')
  return await res.json()
}

export const deleteCategory = async (id) => {
  const res = await fetch(`${BASE_URL}/category/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Failed to delete category')
  return await res.json()
}

export const toggleCategoryStatus = async (id, status) => {
  const res = await fetch(`${BASE_URL}/category/${id}/status`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify({ status }),
  })
  if (!res.ok) throw new Error('Failed to change category status')
  return await res.json()
}

// Inventory APIs
export const fetchAllInventories = async () => {
  const res = await fetch(`${BASE_URL}/inventory/all`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Error fetching inventories')
  return await res.json()
}

export const fetchInventoryById = async (id) => {
  const res = await fetch(`${BASE_URL}/inventory/${id}`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Error fetching inventory')
  return await res.json()
}

export const createInventory = async (data) => {
  const res = await fetch(`${BASE_URL}/inventory/add`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to create inventory')
  return await res.json()
}

export const updateInventory = async (id, data) => {
  const res = await fetch(`${BASE_URL}/inventory/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to update inventory')
  return await res.json()
}

export const deleteInventory = async (id) => {
  const res = await fetch(`${BASE_URL}/inventory/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Failed to delete inventory')
  return await res.json()
}

export const toggleInventoryStatus = async (id, status) => {
  const res = await fetch(`${BASE_URL}/inventory/${id}/status`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify({ status }),
  })
  if (!res.ok) throw new Error('Failed to change inventory status')
  return await res.json()
}

export const assignInventoryToWarehouse = async (data) => {
  const res = await fetch(`${BASE_URL}/inventory/assign`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to assign inventory to warehouse')
  return await res.json()
}

export const adjustInventoryQuantity = async (data) => {
  const res = await fetch(`${BASE_URL}/inventory/adjust`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to adjust inventory quantity')
  return await res.json()
}

export const getInventoryByWarehouse = async (warehouseId) => {
  const res = await fetch(`${BASE_URL}/inventory/warehouse/${warehouseId}`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Error fetching warehouse inventory')
  return await res.json()
}

export const getLowStockAlerts = async () => {
  const res = await fetch(`${BASE_URL}/inventory/alerts/low-stock`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Error fetching low stock alerts')
  return await res.json()
}