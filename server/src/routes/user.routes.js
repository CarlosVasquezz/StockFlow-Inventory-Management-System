import { Router } from 'express'

import {
  authenticate
} from '../middleware/auth.middleware.js'

import {
  authorize
} from '../middleware/role.middleware.js'

import * as userController
  from '../controllers/user.controller.js'

const router = Router()

router.use(authenticate)

router.use(authorize('admin'))

router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})

router.get(
  '/',
  userController.getUsers
)

router.get(
  '/roles',
  userController.getRoles
)

router.get(
  '/:id',
  userController.getUserById
)

router.post(
  '/',
  userController.createUser
)

router.put(
  '/:id',
  userController.updateUser
)

router.patch(
  '/:id/status',
  userController.changeUserStatus
)

router.patch(
  '/:id/password',
  userController.resetUserPassword
)

export default router