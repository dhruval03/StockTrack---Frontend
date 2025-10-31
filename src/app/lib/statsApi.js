// lib/statsApi.js
import { getAuth } from '@/app/utils/auth'

const BASE_URL = process.env.NEXT_PUBLIC_API_URL

const getHeaders = () => {
  const { token } = getAuth()
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

export const fetchTeamStats = async () => {
  const res = await fetch(`${BASE_URL}/manager/stats/team`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Error fetching team stats')
  return await res.json()
}

export const fetchWarehouseStats = async () => {
  const res = await fetch(`${BASE_URL}/manager/stats/warehouse`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Error fetching warehouse stats')
  return await res.json()
}

export const fetchRecentActivity = async (limit = 5) => {
  const res = await fetch(`${BASE_URL}/manager/stats/recent-activity?limit=${limit}`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Error fetching recent activity')
  return await res.json()
}

export const fetchManagers = async () => {
  const res = await fetch(`${BASE_URL}/manager/stats/managers`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Error fetching managers')
  return await res.json()
}

export const fetchStaffByManager = async (managerId) => {
  const res = await fetch(`${BASE_URL}/manager/stats/manager/${managerId}/staff`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Error fetching staff by manager')
  return await res.json()
}

export const fetchUsersWithoutWarehouse = async () => {
  const res = await fetch(`${BASE_URL}/manager/stats/users-without-warehouse`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Error fetching users without warehouse')
  return await res.json()
}

export const fetchStaffWithoutManager = async () => {
  const res = await fetch(`${BASE_URL}/manager/stats/staff-without-manager`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error('Error fetching staff without manager')
  return await res.json()
}