import { Router } from 'express'

import * as categoryController from '../controllers/category.controller.js'

import { authenticate } from '../middleware/auth.middleware.js'
import { authorize } from '../middleware/role.middleware.js'

const router = Router()

router.use(authenticate)
router.use(authorize('admin', 'manager'))

router.get(
  '/',
  categoryController.getCategories
)

router.get(
  '/options',
  categoryController.getCategoryOptions
)

router.get(
  '/:id',
  categoryController.getCategoryById
)

router.post(
  '/',
  categoryController.createCategory
)

router.put(
  '/:id',
  categoryController.updateCategory
)

router.patch(
  '/:id/status',
  categoryController.changeCategoryStatus
)



export default router