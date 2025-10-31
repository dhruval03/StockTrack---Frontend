import { getAuth } from '@/app/utils/auth'

const BASE_URL = process.env.NEXT_PUBLIC_API_URL

const getHeaders = () => {
  const { token } = getAuth()
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

export const fetchAllTransferRequests = async () => {
  const res = await fetch(`${BASE_URL}/transfer-request/all`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Error fetching transfer requests')
  return await res.json()
}

export const fetchTransferRequestById = async (id) => {
  const res = await fetch(`${BASE_URL}/transfer-request/${id}`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Error fetching transfer request')
  return await res.json()
}

export const approveTransferRequest = async (id) => {
  const res = await fetch(`${BASE_URL}/transfer-request/${id}/approve`, {
    method: 'PATCH',
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Failed to approve transfer request')
  return await res.json()
}

export const rejectTransferRequest = async (id, reason) => {
  const res = await fetch(`${BASE_URL}/transfer-request/${id}/reject`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify({ reason }),
  })
  if (!res.ok) throw new Error('Failed to reject transfer request')
  return await res.json()
}

export const cancelTransferRequest = async (id) => {
  const res = await fetch(`${BASE_URL}/transfer-request/${id}/cancel`, {
    method: 'PATCH',
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Failed to cancel transfer request')
  return await res.json()
}

export const getTransferRequestStats = async () => {
  const res = await fetch(`${BASE_URL}/transfer-request/stats/summary`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Error fetching transfer request stats')
  return await res.json()
}