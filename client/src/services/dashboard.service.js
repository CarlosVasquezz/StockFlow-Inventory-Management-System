
import api from './api'

// ======================================================
// COMPLETE DASHBOARD
// ======================================================

export const getDashboard = async (
  params = {},
  signal
) => {
  const response = await api.get('/dashboard', {
    params,
    signal
  })

  return response.data.data
}

// ======================================================
// SUMMARY
// ======================================================

export const getDashboardSummary = async signal => {
  const response = await api.get(
    '/dashboard/summary',
    { signal }
  )

  return response.data.data
}

// ======================================================
// MOVEMENT ANALYTICS
// ======================================================

export const getMovementAnalytics = async (
  days = 7,
  signal
) => {
  const response = await api.get(
    '/dashboard/movements',
    {
      params: { days },
      signal
    }
  )

  return response.data.data
}

// ======================================================
// CATEGORY ANALYTICS
// ======================================================

export const getCategoryAnalytics = async signal => {
  const response = await api.get(
    '/dashboard/categories',
    { signal }
  )

  return response.data.data
}

// ======================================================
// WAREHOUSE ANALYTICS
// ======================================================

export const getWarehouseAnalytics = async signal => {
  const response = await api.get(
    '/dashboard/warehouses',
    { signal }
  )

  return response.data.data
}

// ======================================================
// STOCK ALERTS
// ======================================================

export const getStockAlerts = async (
  limit = 10,
  signal
) => {
  const response = await api.get(
    '/dashboard/stock-alerts',
    {
      params: { limit },
      signal
    }
  )

  return response.data.data
}

// ======================================================
// RECENT MOVEMENTS
// ======================================================

export const getRecentMovements = async (
  limit = 10,
  signal
) => {
  const response = await api.get(
    '/dashboard/recent-movements',
    {
      params: { limit },
      signal
    }
  )

  return response.data.data
}
