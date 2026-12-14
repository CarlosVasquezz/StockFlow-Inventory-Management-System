
import * as Movement from '../models/movement.model.js'

import AppError from '../utils/AppError.js'

import {
  validateId,
  validateOptionalString,
  validatePagination
} from '../utils/validators.js'

import {
  withTransaction
} from '../utils/transaction.js'

const MAX_STOCK = 2147483647

const MAX_MOVEMENT_ID = 18446744073709551615n

const MOVEMENT_TYPES = [
  'IN',
  'OUT',
  'ADJUSTMENT'
]

// Validate BIGINT movement ID

const validateMovementId = value => {
  if (
    typeof value !== 'string' ||
    !/^\d{1,20}$/.test(value)
  ) {
    throw new AppError(
      'Invalid movement ID',
      400
    )
  }

  const id = BigInt(value)

  if (
    id < 1n ||
    id > MAX_MOVEMENT_ID
  ) {
    throw new AppError(
      'Invalid movement ID',
      400
    )
  }

  return id.toString()
}

// Validate movement quantity

const validateQuantity = (
  value,
  movementType
) => {
  if (
    typeof value !== 'number' &&
    typeof value !== 'string'
  ) {
    throw new AppError(
      'Quantity must be an integer',
      400
    )
  }

  if (!/^\d+$/.test(String(value))) {
    throw new AppError(
      'Quantity must be a non-negative integer',
      400
    )
  }

  const quantity = Number(value)

  if (
    !Number.isSafeInteger(quantity) ||
    quantity > MAX_STOCK
  ) {
    throw new AppError(
      'Quantity exceeds the allowed range',
      400
    )
  }

  if (
    movementType !== 'ADJUSTMENT' &&
    quantity === 0
  ) {
    throw new AppError(
      'Movement quantity must be greater than zero',
      400
    )
  }

  return quantity
}

// Validate optional filter ID

const validateFilterId = (
  value,
  field
) => {
  if (
    value === undefined ||
    value === '' ||
    value === 'all'
  ) {
    return null
  }

  return validateId(value, field)
}

// Validate calendar date

const validateDate = (
  value,
  field
) => {
  if (
    value === undefined ||
    value === ''
  ) {
    return null
  }

  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    throw new AppError(
      `${field} must use YYYY-MM-DD format`,
      400
    )
  }

  const date = new Date(
    `${value}T00:00:00.000Z`
  )

  if (
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value ||
    value < '1000-01-01' ||
    value > '9999-12-30'
  ) {
    throw new AppError(
      `${field} is invalid`,
      400
    )
  }

  return value
}

// Validate movement request

const validateMovementData = data => {
  if (
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data)
  ) {
    throw new AppError(
      'Invalid movement data',
      400
    )
  }

  const allowedFields = [
    'inventoryId',
    'movementType',
    'quantity',
    'reference',
    'notes'
  ]

  const invalidFields = Object.keys(data)
    .filter(field => !allowedFields.includes(field))

  if (invalidFields.length > 0) {
    throw new AppError(
      'Unexpected movement fields',
      400
    )
  }

  const inventoryId = validateId(
    data.inventoryId,
    'Inventory ID'
  )

  const movementType = data.movementType

  if (!MOVEMENT_TYPES.includes(movementType)) {
    throw new AppError(
      'Invalid movement type',
      400
    )
  }

  const quantity = validateQuantity(
    data.quantity,
    movementType
  )

  const reference = validateOptionalString(
    data.reference,
    'Reference',
    100
  )

  const notes = validateOptionalString(
    data.notes,
    'Notes',
    2000
  )

  if (
    movementType === 'ADJUSTMENT' &&
    !notes
  ) {
    throw new AppError(
      'Notes are required for stock adjustments',
      400
    )
  }

  return {
    inventoryId,
    movementType,
    quantity,
    reference,
    notes
  }
}

// Calculate stock variation

export const calculateMovement = ({
  previousStock,
  movementType,
  quantity
}) => {
  let newStock

  switch (movementType) {
    case 'IN':
      newStock = previousStock + quantity
      break

    case 'OUT':
      newStock = previousStock - quantity
      break

    case 'ADJUSTMENT':
      newStock = quantity
      break

    default:
      throw new AppError(
        'Invalid movement type',
        400
      )
  }

  if (newStock < 0) {
    throw new AppError(
      `Insufficient stock. Available units: ${previousStock}`,
      409
    )
  }

  if (newStock > MAX_STOCK) {
    throw new AppError(
      'Stock exceeds the maximum allowed quantity',
      409
    )
  }

  const variation = newStock - previousStock

  if (variation === 0) {
    throw new AppError(
      'Movement does not change current stock',
      400
    )
  }

  return {
    previousStock,
    newStock,
    quantity: variation
  }
}

// Get movement list

export const getMovements = async (
  query = {}
) => {
  const { page, limit, offset } =
    validatePagination(query)

  const search = validateOptionalString(
    query.search,
    'Search',
    100
  ) || ''

  const movementType =
    query.movementType ?? 'all'

  if (
    movementType !== 'all' &&
    !MOVEMENT_TYPES.includes(movementType)
  ) {
    throw new AppError(
      'Invalid movement type filter',
      400
    )
  }

  const warehouseId = validateFilterId(
    query.warehouseId,
    'Warehouse ID'
  )

  const productId = validateFilterId(
    query.productId,
    'Product ID'
  )

  const userId = validateFilterId(
    query.userId,
    'User ID'
  )

  const dateFrom = validateDate(
    query.dateFrom,
    'Start date'
  )

  const dateTo = validateDate(
    query.dateTo,
    'End date'
  )

  if (
    dateFrom &&
    dateTo &&
    dateFrom > dateTo
  ) {
    throw new AppError(
      'Start date cannot be after end date',
      400
    )
  }

  const [result, summary] = await Promise.all([
    Movement.findAll({
      search,
      movementType,
      warehouseId,
      productId,
      userId,
      dateFrom,
      dateTo,
      limit,
      offset
    }),

    Movement.getSummary()
  ])

  return {
    movements: result.movements,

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

// Get movement detail

export const getMovementById = async value => {
  const id = validateMovementId(value)

  const movement = await Movement.findById(id)

  if (!movement) {
    throw new AppError(
      'Stock movement not found',
      404
    )
  }

  return movement
}

// Register stock movement

export const createMovement = async (
  data,
  user
) => {
  if (!user) {
    throw new AppError(
      'Authentication required',
      401
    )
  }

  if (
    !['admin', 'manager', 'operator']
      .includes(user.role)
  ) {
    throw new AppError(
      'Access denied',
      403
    )
  }

  const validatedData =
    validateMovementData(data)

  if (
    validatedData.movementType === 'ADJUSTMENT' &&
    !['admin', 'manager'].includes(user.role)
  ) {
    throw new AppError(
      'You are not authorized to adjust stock',
      403
    )
  }

  try {
    return await withTransaction(
      async connection => {

        // Resolve inventory identity

        const identity =
          await Movement.findInventoryIdentity(
            validatedData.inventoryId,
            connection
          )

        if (!identity) {
          throw new AppError(
            'Inventory record not found',
            404
          )
        }

        // Lock related product

        const product =
          await Movement.lockProduct(
            identity.productId,
            connection
          )

        if (!product) {
          throw new AppError(
            'Product not found',
            404
          )
        }

        // Lock related warehouse

        const warehouse =
          await Movement.lockWarehouse(
            identity.warehouseId,
            connection
          )

        if (!warehouse) {
          throw new AppError(
            'Warehouse not found',
            404
          )
        }

        // Lock inventory

        const inventory =
          await Movement.lockInventory(
            validatedData.inventoryId,
            connection
          )

        if (!inventory) {
          throw new AppError(
            'Inventory record not found',
            404
          )
        }

        // Verify inventory identity

        if (
          inventory.productId !== identity.productId ||
          inventory.warehouseId !== identity.warehouseId
        ) {
          throw new AppError(
            'Inventory identity changed',
            409
          )
        }

        // Validate active entities

        if (!product.isActive) {
          throw new AppError(
            'Cannot register movements for an inactive product',
            409
          )
        }

        if (!warehouse.isActive) {
          throw new AppError(
            'Cannot register movements for an inactive warehouse',
            409
          )
        }

        // Calculate stock using locked data

        const movement = calculateMovement({
          previousStock: Number(inventory.quantity),

          movementType:
            validatedData.movementType,

          quantity:
            validatedData.quantity
        })

        // Update inventory

        const affectedRows =
          await Movement.updateInventoryQuantity(
            inventory.id,
            movement.newStock,
            connection
          )

        if (affectedRows !== 1) {
          throw new AppError(
            'Unable to update inventory',
            500
          )
        }

        // Insert movement history

        const movementId = await Movement.create(
          {
            productId: inventory.productId,

            warehouseId: inventory.warehouseId,

            userId: user.id,

            movementType:
              validatedData.movementType,

            quantity: movement.quantity,

            previousStock:
              movement.previousStock,

            newStock: movement.newStock,

            reference:
              validatedData.reference,

            notes:
              validatedData.notes
          },
          connection
        )

        // Return created movement

        const createdMovement =
          await Movement.findById(
            movementId,
            connection
          )

        if (!createdMovement) {
          throw new AppError(
            'Unable to retrieve created movement',
            500
          )
        }

        return createdMovement
      }
    )
  } catch (error) {
    if (
      error.code === 'ER_LOCK_DEADLOCK' ||
      error.code === 'ER_LOCK_WAIT_TIMEOUT'
    ) {
      throw new AppError(
        'Inventory is temporarily busy. Please try again.',
        503
      )
    }

    throw error
  }
}
