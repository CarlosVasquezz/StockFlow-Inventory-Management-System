
import * as dashboardService from '../services/dashboard.service.js'

// ======================================================
// GET COMPLETE DASHBOARD
// ======================================================

export const getDashboard = async (req, res) => {
  const data = await dashboardService.getDashboard(
    req.query
  )

  res.set('Cache-Control', 'no-store')

  return res.status(200).json({
    success: true,
    data
  })
}

// ======================================================
// GET DASHBOARD SUMMARY
// ======================================================

export const getSummary = async (req, res) => {
  const data = await dashboardService.getSummary()

  res.set('Cache-Control', 'no-store')

  return res.status(200).json({
    success: true,
    data
  })
}

// ======================================================
// GET MOVEMENT ANALYTICS
// ======================================================

export const getMovementAnalytics = async (
  req,
  res
) => {
  const data =
    await dashboardService.getMovementAnalytics(
      req.query
    )

  res.set('Cache-Control', 'no-store')

  return res.status(200).json({
    success: true,
    data
  })
}

// ======================================================
// GET CATEGORY ANALYTICS
// ======================================================

export const getCategoryAnalytics = async (
  req,
  res
) => {
  const data =
    await dashboardService.getCategoryAnalytics()

  res.set('Cache-Control', 'no-store')

  return res.status(200).json({
    success: true,
    data
  })
}

// ======================================================
// GET WAREHOUSE ANALYTICS
// ======================================================

export const getWarehouseAnalytics = async (
  req,
  res
) => {
  const data =
    await dashboardService.getWarehouseAnalytics()

  res.set('Cache-Control', 'no-store')

  return res.status(200).json({
    success: true,
    data
  })
}

// ======================================================
// GET STOCK ALERTS
// ======================================================

export const getStockAlerts = async (req, res) => {
  const data = await dashboardService.getStockAlerts(
    req.query
  )

  res.set('Cache-Control', 'no-store')

  return res.status(200).json({
    success: true,
    data
  })
}

// ======================================================
// GET RECENT MOVEMENTS
// ======================================================

export const getRecentMovements = async (
  req,
  res
) => {
  const data =
    await dashboardService.getRecentMovements(
      req.query
    )

  res.set('Cache-Control', 'no-store')

  return res.status(200).json({
    success: true,
    data
  })
}
