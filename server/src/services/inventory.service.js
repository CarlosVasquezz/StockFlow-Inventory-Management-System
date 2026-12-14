
import * as inventoryModel
  from '../models/inventory.model.js'

import AppError from '../utils/AppError.js'

import {
  withTransaction
} from '../utils/transaction.js'

import {
  validateId,
  validatePagination,
  validateNonNegativeInteger
} from '../utils/validators.js'

// Normalize database values

const normalizeInventory = (record) => ({
  ...record,

  quantity: Number(record.quantity),

  minimumStock: Number(
    record.minimumStock
  ),

  productIsActive: Boolean(
    record.productIsActive
  ),

  warehouseIsActive: Boolean(
    record.warehouseIsActive
  ),

  costPrice: String(record.costPrice),

  salePrice: String(record.salePrice),

  inventoryValue: String(
    record.inventoryValue
  )
})

// Validate request body

const validateBody = (
  data,
  allowedFields
) => {
  if (
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data)
  ) {
    throw new AppError(
      'Invalid request body',
      400
    )
  }

  const invalidFields = Object.keys(data)
    .filter(
      field => !allowedFields.includes(field)
    )

  if (invalidFields.length > 0) {
    throw new AppError(
      `Unsupported fields: ${invalidFields.join(', ')}`,
      400
    )
  }
}

// Validate optional filter ID

const validateOptionalId = (
  value,
  field
) => {
  if (
    value === undefined ||
    value === null ||
    value === '' ||
    value === 'all'
  ) {
    return null
  }

  return validateId(value, field)
}

// Lock warehouse and validate availability

const lockWarehouse = async (
  connection,
  warehouseId
) => {
  const [rows] = await connection.execute(
    `
      SELECT
        id,
        is_active AS isActive

      FROM warehouses

      WHERE id = ?

      FOR UPDATE
    `,
    [warehouseId]
  )

  const warehouse = rows[0]

  if (!warehouse) {
    throw new AppError(
      'Warehouse not found',
      404
    )
  }

  if (!warehouse.isActive) {
    throw new AppError(
      'Cannot register inventory in an inactive warehouse',
      409
    )
  }

  return warehouse
}

// Lock product and validate availability

const lockProduct = async (
  connection,
  productId
) => {
  const [rows] = await connection.execute(
    `
      SELECT
        id,
        is_active AS isActive

      FROM products

      WHERE id = ?

      FOR UPDATE
    `,
    [productId]
  )

  const product = rows[0]

  if (!product) {
    throw new AppError(
      'Product not found',
      404
    )
  }

  if (!product.isActive) {
    throw new AppError(
      'Cannot register an inactive product',
      409
    )
  }

  return product
}

// Lock inventory record

const lockInventory = async (
  connection,
  id
) => {
  const [rows] = await connection.execute(
    `
      SELECT
        id,
        product_id AS productId,
        warehouse_id AS warehouseId,
        quantity,
        minimum_stock AS minimumStock

      FROM inventory

      WHERE id = ?

      FOR UPDATE
    `,
    [id]
  )

  const record = rows[0]

  if (!record) {
    throw new AppError(
      'Inventory record not found',
      404
    )
  }

  return record
}

// Database error handling

const handleDatabaseError = (error) => {
  if (error.code === 'ER_DUP_ENTRY') {
    throw new AppError(
      'This product is already registered in the selected warehouse',
      409
    )
  }

  if (
    error.code === 'ER_LOCK_DEADLOCK' ||
    error.code === 'ER_LOCK_WAIT_TIMEOUT'
  ) {
    throw new AppError(
      'The record is currently busy. Please try again.',
      503
    )
  }

  throw error
}

// Get inventory records

export const getInventory = async (
  query = {}
) => {
  const {
    page,
    limit,
    offset
  } = validatePagination(query)

  const search = query.search ?? ''

  if (
    typeof search !== 'string' ||
    search.length > 100
  ) {
    throw new AppError(
      'Search cannot exceed 100 characters',
      400
    )
  }

  const warehouseId = validateOptionalId(
    query.warehouseId,
    'Warehouse ID'
  )

  const categoryId = validateOptionalId(
    query.categoryId,
    'Category ID'
  )

  const productId = validateOptionalId(
    query.productId,
    'Product ID'
  )

  const stockStatus =
    query.stockStatus ?? 'all'

  const allowedStatuses = [
    'all',
    'in_stock',
    'low_stock',
    'out_of_stock'
  ]

  if (!allowedStatuses.includes(stockStatus)) {
    throw new AppError(
      'Invalid stock status',
      400
    )
  }

  const [result, summary] = await Promise.all([
    inventoryModel.findAll({
      search: search.trim(),
      warehouseId,
      categoryId,
      productId,
      stockStatus,
      limit,
      offset
    }),

    inventoryModel.getSummary()
  ])

  return {
    inventory: result.inventory.map(
      normalizeInventory
    ),

    summary,

    pagination: {
      page,
      limit,
      total: result.total,
      totalPages: Math.ceil(
        result.total / limit
      )
    }
  }
}

// Get inventory record by ID

export const getInventoryById = async (
  value
) => {
  const id = validateId(
    value,
    'Inventory ID'
  )

  const record =
    await inventoryModel.findById(id)

  if (!record) {
    throw new AppError(
      'Inventory record not found',
      404
    )
  }

  return normalizeInventory(record)
}

// Register product in warehouse

export const createInventory = async (
  data
) => {
  validateBody(data, [
    'productId',
    'warehouseId',
    'minimumStock'
  ])

  const productId = validateId(
    data.productId,
    'Product ID'
  )

  const warehouseId = validateId(
    data.warehouseId,
    'Warehouse ID'
  )

  const minimumStock =
    validateNonNegativeInteger(
      data.minimumStock === undefined
        ? 5
        : data.minimumStock,
      'Minimum stock'
    )

  try {
    return await withTransaction(
      async connection => {
        // Consistent lock order:
        // warehouse -> product -> inventory

        await lockWarehouse(
          connection,
          warehouseId
        )

        await lockProduct(
          connection,
          productId
        )

        const existing =
          await inventoryModel
            .findByProductAndWarehouse(
              productId,
              warehouseId,
              connection
            )

        if (existing) {
          throw new AppError(
            'This product is already registered in the selected warehouse',
            409
          )
        }

        const record =
          await inventoryModel.create(
            {
              productId,
              warehouseId,
              minimumStock
            },
            connection
          )

        return normalizeInventory(record)
      }
    )
  } catch (error) {
    handleDatabaseError(error)
  }
}

// Update minimum stock

export const changeMinimumStock = async (
  value,
  data
) => {
  const id = validateId(
    value,
    'Inventory ID'
  )

  validateBody(data, ['minimumStock'])

  const minimumStock =
    validateNonNegativeInteger(
      data.minimumStock,
      'Minimum stock'
    )

  try {
    return await withTransaction(
      async connection => {
        await lockInventory(
          connection,
          id
        )

        const record =
          await inventoryModel
            .updateMinimumStock(
              id,
              minimumStock,
              connection
            )

        return normalizeInventory(record)
      }
    )
  } catch (error) {
    handleDatabaseError(error)
  }
}
