
import { Router } from 'express'

import * as warehouseController from '../controllers/warehouse.controller.js'

import {
  authenticate
} from '../middleware/auth.middleware.js'

import {
  authorize
} from '../middleware/role.middleware.js'

const router = Router()

router.use(authenticate)

// Available to all operational roles

router.get(
  '/options',

  authorize(
    'admin',
    'manager',
    'operator'
  ),

  warehouseController.getWarehouseOptions
)

// Management endpoints

router.use(
  authorize('admin', 'manager')
)

router.get(
  '/',
  warehouseController.getWarehouses
)

router.get(
  '/:id',
  warehouseController.getWarehouseById
)

router.post(
  '/',
  warehouseController.createWarehouse
)

router.put(
  '/:id',
  warehouseController.updateWarehouse
)

router.patch(
  '/:id/status',
  warehouseController.changeWarehouseStatus
)

export default router
