// lib/userapi.js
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

export const fetchAllUsers = async () => {
  const res = await fetch(`${BASE_URL}/admin/user/all`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Error fetching users')
  return await res.json()
}

export const createUser = async (data) => {
  const res = await fetch(`${BASE_URL}/admin/user/add`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      ...data,
      warehouseId: data.warehouseId ? parseInt(data.warehouseId) : undefined
    }),
  })
  if (!res.ok) throw new Error('Failed to create user')
  return await res.json()
}

export const updateUser = async (id, data) => {
  const res = await fetch(`${BASE_URL}/admin/user/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify({
      ...data,
      warehouseId: data.warehouseId ? parseInt(data.warehouseId) : undefined
    }),
  })
  if (!res.ok) throw new Error('Failed to update user')
  return await res.json()
}

export const deleteUser = async (id) => {
  const res = await fetch(`${BASE_URL}/admin/user/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Failed to delete user')
  return await res.json()
}

export const toggleUserStatus = async (id, status) => {
  const res = await fetch(`${BASE_URL}/admin/user/${id}/status`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify({ status }),
  })
  if (!res.ok) throw new Error('Failed to change user status')
  return await res.json()
}
