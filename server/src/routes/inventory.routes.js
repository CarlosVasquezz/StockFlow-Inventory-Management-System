
import { Router } from 'express'

import * as inventoryController
  from '../controllers/inventory.controller.js'

import {
  authenticate
} from '../middleware/auth.middleware.js'

import {
  authorize
} from '../middleware/role.middleware.js'

const router = Router()

router.use(authenticate)

// Read permissions

router.get(
  '/',
  authorize(
    'admin',
    'manager',
    'operator'
  ),
  inventoryController.getInventory
)

router.get(
  '/:id',
  authorize(
    'admin',
    'manager',
    'operator'
  ),
  inventoryController.getInventoryById
)

// Management permissions

router.post(
  '/',
  authorize('admin', 'manager'),
  inventoryController.createInventory
)

router.patch(
  '/:id/minimum-stock',
  authorize('admin', 'manager'),
  inventoryController.changeMinimumStock
)

export default router
