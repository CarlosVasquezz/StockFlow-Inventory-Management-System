
import { Router } from 'express'

import {
  authenticate
} from '../middleware/auth.middleware.js'

import {
  authorize
} from '../middleware/role.middleware.js'

import {
  getSuppliers,
  getSupplierOptions,
  getSupplierById,
  createSupplier,
  updateSupplier,
  changeSupplierStatus,
  getSupplierProducts,
  associateProduct,
  updateSupplierProductPrice,
  removeSupplierProduct
} from '../controllers/supplier.controller.js'

const router = Router()

router.use(authenticate)

router.use(
  authorize('admin', 'manager')
)

// Supplier collection

router.get('/', getSuppliers)

router.get('/options', getSupplierOptions)

router.post('/', createSupplier)

// Individual supplier

router.get('/:id', getSupplierById)

router.put('/:id', updateSupplier)

router.patch(
  '/:id/status',
  changeSupplierStatus
)

// Supplier-product relationships

router.get(
  '/:id/products',
  getSupplierProducts
)

router.post(
  '/:id/products',
  associateProduct
)

router.patch(
  '/:id/products/:productId',
  updateSupplierProductPrice
)

router.delete(
  '/:id/products/:productId',
  removeSupplierProduct
)

export default router
