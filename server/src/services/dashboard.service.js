
import pool from '../config/database.js'

import AppError from '../utils/AppError.js'

import * as dashboardModel from '../models/dashboard.model.js'

// ======================================================
// CONFIGURATION
// ======================================================

const ALLOWED_PERIODS = [7, 14, 30, 90]

const DEFAULT_PERIOD = 7

const DEFAULT_LIMIT = 10

const MAX_LIMIT = 50

// ======================================================
// VALIDATORS
// ======================================================

const validatePeriod = value => {
  if (value === undefined) {
    return DEFAULT_PERIOD
  }

  if (
    typeof value !== 'string' &&
    typeof value !== 'number'
  ) {
    throw new AppError(
      'Invalid dashboard period',
      400
    )
  }

  if (!/^\d+$/.test(String(value))) {
    throw new AppError(
      'Invalid dashboard period',
      400
    )
  }

  const days = Number(value)

  if (!ALLOWED_PERIODS.includes(days)) {
    throw new AppError(
      'Period must be 7, 14, 30 or 90 days',
      400
    )
  }

  return days
}

const validateLimit = value => {
  if (value === undefined) {
    return DEFAULT_LIMIT
  }

  if (
    typeof value !== 'string' &&
    typeof value !== 'number'
  ) {
    throw new AppError(
      'Invalid limit',
      400
    )
  }

  if (!/^\d+$/.test(String(value))) {
    throw new AppError(
      'Limit must be a positive integer',
      400
    )
  }

  const limit = Number(value)

  if (
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > MAX_LIMIT
  ) {
    throw new AppError(
      `Limit must be between 1 and ${MAX_LIMIT}`,
      400
    )
  }

  return limit
}

// ======================================================
// CONSISTENT READ TRANSACTION
// ======================================================

const withReadSnapshot = async callback => {
  const connection = await pool.getConnection()

  try {
    await connection.query(`
      SET TRANSACTION ISOLATION LEVEL
      REPEATABLE READ
    `)

    await connection.query(`
      START TRANSACTION
      WITH CONSISTENT SNAPSHOT,
      READ ONLY
    `)

    const result = await callback(connection)

    await connection.commit()

    return result
  } catch (error) {
    try {
      await connection.rollback()
    } catch (rollbackError) {
      console.error(
        'Dashboard rollback failed:',
        rollbackError.message
      )
    }

    throw error
  } finally {
    connection.release()
  }
}

// ======================================================
// NORMALIZERS
// ======================================================

const normalizeSummary = row => {
  const lowStock = Number(row.lowStock)

  const outOfStock = Number(row.outOfStock)

  return {
    totalProducts: Number(row.totalProducts),

    activeProducts: Number(row.activeProducts),

    activeCategories: Number(row.activeCategories),

    activeWarehouses: Number(row.activeWarehouses),

    activeSuppliers: Number(row.activeSuppliers),

    totalInventoryRecords: Number(
      row.totalInventoryRecords
    ),

    totalUnits: Number(row.totalUnits),

    inventoryValue: String(row.inventoryValue),

    potentialSaleValue: String(
      row.potentialSaleValue
    ),

    lowStock,

    outOfStock,

    stockAlerts: lowStock + outOfStock
  }
}

const normalizeMovementTrend = row => ({
  date: row.date,

  stockIn: Number(row.stockIn),

  stockOut: Number(row.stockOut),

  positiveAdjustments: Number(
    row.positiveAdjustments
  ),

  negativeAdjustments: Number(
    row.negativeAdjustments
  ),

  movementCount: Number(row.movementCount)
})

const normalizeCategory = row => ({
  categoryId: row.categoryId,

  categoryName: row.categoryName,

  isActive: Boolean(row.isActive),

  productCount: Number(row.productCount),

  totalUnits: Number(row.totalUnits),

  inventoryValue: String(row.inventoryValue)
})

const normalizeWarehouse = row => ({
  warehouseId: row.warehouseId,

  warehouseName: row.warehouseName,

  location: row.location,

  isActive: Boolean(row.isActive),

  productCount: Number(row.productCount),

  totalUnits: Number(row.totalUnits),

  inventoryValue: String(row.inventoryValue),

  lowStock: Number(row.lowStock),

  outOfStock: Number(row.outOfStock),

  stockAlerts:
    Number(row.lowStock) +
    Number(row.outOfStock)
})

const normalizeStockAlert = row => ({
  ...row,

  quantity: Number(row.quantity),

  minimumStock: Number(row.minimumStock),

  shortage: Number(row.shortage)
})

const normalizeRecentMovement = row => ({
  ...row,

  id: String(row.id),

  quantity: Number(row.quantity),

  previousStock: Number(row.previousStock),

  newStock: Number(row.newStock)
})

// ======================================================
// MOVEMENT TOTALS
// ======================================================

const calculateMovementTotals = trends => {
  const totals = trends.reduce(
    (result, item) => ({
      stockIn:
        result.stockIn + item.stockIn,

      stockOut:
        result.stockOut + item.stockOut,

      positiveAdjustments:
        result.positiveAdjustments +
        item.positiveAdjustments,

      negativeAdjustments:
        result.negativeAdjustments +
        item.negativeAdjustments,

      movementCount:
        result.movementCount +
        item.movementCount
    }),

    {
      stockIn: 0,

      stockOut: 0,

      positiveAdjustments: 0,

      negativeAdjustments: 0,

      movementCount: 0
    }
  )

  return {
    ...totals,

    netChange:
      totals.stockIn -
      totals.stockOut +
      totals.positiveAdjustments -
      totals.negativeAdjustments
  }
}

// ======================================================
// GET SUMMARY
// ======================================================

export const getSummary = async (
  db = pool
) => {
  const summary =
    await dashboardModel.getDashboardSummary(db)

  return normalizeSummary(summary)
}

// ======================================================
// GET MOVEMENT ANALYTICS
// ======================================================

export const getMovementAnalytics = async (
  query = {},
  db = pool
) => {
  const days = validatePeriod(query.days)

  const rows =
    await dashboardModel.getMovementTrends(
      days,
      db
    )

  const trends = rows.map(
    normalizeMovementTrend
  )

  return {
    days,

    startDate: trends[0]?.date ?? null,

    endDate:
      trends[trends.length - 1]?.date ?? null,

    totals: calculateMovementTotals(trends),

    trends
  }
}

// ======================================================
// GET CATEGORY ANALYTICS
// ======================================================

export const getCategoryAnalytics = async (
  db = pool
) => {
  const rows =
    await dashboardModel.getCategoryDistribution(db)

  return rows.map(normalizeCategory)
}

// ======================================================
// GET WAREHOUSE ANALYTICS
// ======================================================

export const getWarehouseAnalytics = async (
  db = pool
) => {
  const rows =
    await dashboardModel.getWarehouseDistribution(db)

  return rows.map(normalizeWarehouse)
}

// ======================================================
// GET STOCK ALERTS
// ======================================================

export const getStockAlerts = async (
  query = {},
  db = pool
) => {
  const limit = validateLimit(query.limit)

  const rows =
    await dashboardModel.getStockAlerts(
      limit,
      db
    )

  return rows.map(normalizeStockAlert)
}

// ======================================================
// GET RECENT MOVEMENTS
// ======================================================

export const getRecentMovements = async (
  query = {},
  db = pool
) => {
  const limit = validateLimit(query.limit)

  const rows =
    await dashboardModel.getRecentMovements(
      limit,
      db
    )

  return rows.map(normalizeRecentMovement)
}

// ======================================================
// GET COMPLETE DASHBOARD
// ======================================================

export const getDashboard = async (
  query = {}
) => {
  const days = validatePeriod(query.days)

  const alertLimit = validateLimit(
    query.alertLimit
  )

  const movementLimit = validateLimit(
    query.movementLimit
  )

  return withReadSnapshot(async connection => {
    const summary = await getSummary(
      connection
    )

    const movements = await getMovementAnalytics(
      { days },
      connection
    )

    const categories = await getCategoryAnalytics(
      connection
    )

    const warehouses = await getWarehouseAnalytics(
      connection
    )

    const stockAlerts = await getStockAlerts(
      { limit: alertLimit },
      connection
    )

    const recentMovements = await getRecentMovements(
      { limit: movementLimit },
      connection
    )

    return {
      summary,

      movements,

      categories,

      warehouses,

      stockAlerts,

      recentMovements,

      generatedAt: new Date().toISOString()
    }
  })
}
