// app/lib/staffApi.js
import { getAuth } from '@/app/utils/auth'

const BASE_URL = process.env.NEXT_PUBLIC_API_URL

const getHeaders = () => {
  const { token } = getAuth()
  console.log('Staff API Auth Token:', token)
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

// Get staff's assigned warehouse
export const getMyWarehouse = async () => {
  const res = await fetch(`${BASE_URL}/staff/my-warehouse`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Failed to fetch your warehouse')
  return await res.json()
}

// Get inventory for staff's warehouse (automatically filtered by backend)
export const getMyWarehouseInventory = async () => {
  const res = await fetch(`${BASE_URL}/staff/my-inventory`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Failed to fetch warehouse inventory')
  return await res.json()
}