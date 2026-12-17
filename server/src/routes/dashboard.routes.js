
import { Router } from 'express'

import {
  authenticate
} from '../middleware/auth.middleware.js'

import {
  authorize
} from '../middleware/role.middleware.js'

import {
  getDashboard,
  getSummary,
  getMovementAnalytics,
  getCategoryAnalytics,
  getWarehouseAnalytics,
  getStockAlerts,
  getRecentMovements
} from '../controllers/dashboard.controller.js'

const router = Router()

// ======================================================
// AUTHENTICATION AND AUTHORIZATION
// ======================================================

router.use(authenticate)

router.use(
  authorize(
    'admin',
    'manager',
    'operator'
  )
)

// ======================================================
// DASHBOARD ROUTES
// ======================================================

router.get(
  '/',
  getDashboard
)

router.get(
  '/summary',
  getSummary
)

router.get(
  '/movements',
  getMovementAnalytics
)

router.get(
  '/categories',
  getCategoryAnalytics
)

router.get(
  '/warehouses',
  getWarehouseAnalytics
)

router.get(
  '/stock-alerts',
  getStockAlerts
)

router.get(
  '/recent-movements',
  getRecentMovements
)

export default router
