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

export const fetchAllWarehouses = async () => {
  const res = await fetch(`${BASE_URL}/admin/warehouse/all`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Error fetching warehouses')
  return await res.json()
}

export const fetchWarehouseById = async (id) => {
  const res = await fetch(`${BASE_URL}/admin/warehouse/${id}`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Error fetching warehouse')
  return await res.json()
}

export const createWarehouse = async (data) => {
  const res = await fetch(`${BASE_URL}/admin/warehouse/add`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to create warehouse')
  return await res.json()
}

export const updateWarehouse = async (id, data) => {
  const res = await fetch(`${BASE_URL}/admin/warehouse/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to update warehouse')
  return await res.json()
}

export const deleteWarehouse = async (id) => {
  const res = await fetch(`${BASE_URL}/admin/warehouse/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Failed to delete warehouse')
  return await res.json()
}

export const toggleWarehouseStatus = async (id, status) => {
  const res = await fetch(`${BASE_URL}/admin/warehouse/${id}/status`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify({ status }),
  })
  if (!res.ok) throw new Error('Failed to change warehouse status')
  return await res.json()
}

export const assignUsersToWarehouse = async (id, userIds) => {
  const res = await fetch(`${BASE_URL}/admin/warehouse/${id}/assign-users`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ userIds }),
  })
  if (!res.ok) throw new Error('Failed to assign users to warehouse')
  return await res.json()
}

export const removeUserFromWarehouse = async (userId) => {
  const res = await fetch(`${BASE_URL}/admin/warehouse/user/${userId}/remove`, {
    method: 'DELETE',
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Failed to remove user from warehouse')
  return await res.json()
}