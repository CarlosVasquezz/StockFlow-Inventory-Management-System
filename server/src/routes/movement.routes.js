
import { Router } from 'express'

import {
  authenticate
} from '../middleware/auth.middleware.js'

import {
  authorize
} from '../middleware/role.middleware.js'

import {
  getMovements,
  getMovementById,
  createMovement
} from '../controllers/movement.controller.js'

const router = Router()

router.use(authenticate)

router.use(
  authorize(
    'admin',
    'manager',
    'operator'
  )
)

router.get(
  '/',
  getMovements
)

router.get(
  '/:id',
  getMovementById
)

router.post(
  '/',
  createMovement
)

export default router
