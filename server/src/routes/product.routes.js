import { Router } from 'express'

import * as productController from '../controllers/product.controller.js'

import { authenticate } from '../middleware/auth.middleware.js'

import { authorize } from '../middleware/role.middleware.js'

const router = Router()

router.use(authenticate)

router.get(
  '/',
  authorize('admin', 'manager', 'operator'),
  productController.getProducts
)

router.get(
  '/:id',
  authorize('admin', 'manager', 'operator'),
  productController.getProductById
)

router.use(authorize('admin', 'manager'))

router.post(
  '/',
  productController.createProduct
)

router.put(
  '/:id',
  productController.updateProduct
)

router.patch(
  '/:id/status',
  productController.changeProductStatus
)

export default router