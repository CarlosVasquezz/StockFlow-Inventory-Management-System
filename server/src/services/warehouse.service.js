
import * as warehouseModel from '../models/warehouse.model.js'

import AppError from '../utils/AppError.js'

import {
  withTransaction
} from '../utils/transaction.js'

const validateId = (value) => {
  const id = Number(value)

  if (
    !/^\d+$/.test(String(value)) ||
    !Number.isSafeInteger(id) ||
    id <= 0 ||
    id > 4294967295
  ) {
    throw new AppError(
      'Invalid warehouse ID',
      400
    )
  }

  return id
}

const normalizeOptionalText = (
  value,
  field,
  maxLength
) => {
  if (value === undefined || value === null) {
    return null
  }

  if (typeof value !== 'string') {
    throw new AppError(
      `${field} must be a string`,
      400
    )
  }

  const normalized = value.trim()

  if (normalized.length > maxLength) {
    throw new AppError(
      `${field} cannot exceed ${maxLength} characters`,
      400
    )
  }

  return normalized || null
}

const validateWarehouse = (data = {}) => {
  if (
    !data ||
    typeof data.name !== 'string' ||
    !data.name.trim()
  ) {
    throw new AppError(
      'Warehouse name is required',
      400
    )
  }

  const name = data.name.trim()

  if (name.length > 100) {
    throw new AppError(
      'Warehouse name cannot exceed 100 characters',
      400
    )
  }

  const location = normalizeOptionalText(
    data.location,
    'Location',
    255
  )

  const description = normalizeOptionalText(
    data.description,
    'Description',
    1000
  )

  return {
    name,
    location,
    description
  }
}

const normalizeWarehouse = (warehouse) => ({
  ...warehouse,
  isActive: Boolean(warehouse.isActive),
  productCount: Number(warehouse.productCount),
  totalUnits: Number(warehouse.totalUnits)
})

const handleDatabaseError = (error) => {
  if (error.code === 'ER_DUP_ENTRY') {
    throw new AppError(
      'A warehouse with this name already exists',
      409
    )
  }

  throw error
}

export const getWarehouses = async (query = {}) => {
  const page = Number(query.page ?? 1)
  const limit = Number(query.limit ?? 10)

  const search = query.search ?? ''
  const status = query.status ?? 'all'

  if (
    !Number.isSafeInteger(page) ||
    page < 1
  ) {
    throw new AppError(
      'Page must be a positive integer',
      400
    )
  }

  if (
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    throw new AppError(
      'Limit must be between 1 and 100',
      400
    )
  }

  if (
    typeof search !== 'string' ||
    search.length > 100
  ) {
    throw new AppError(
      'Search must be a string of up to 100 characters',
      400
    )
  }

  if (
    !['all', 'active', 'inactive'].includes(status)
  ) {
    throw new AppError(
      'Invalid warehouse status filter',
      400
    )
  }

  const offset = (page - 1) * limit

  if (!Number.isSafeInteger(offset)) {
    throw new AppError(
      'Invalid pagination offset',
      400
    )
  }

  const [result, summary] = await Promise.all([
    warehouseModel.findAll({
      search: search.trim(),
      status,
      limit,
      offset
    }),

    warehouseModel.getSummary()
  ])

  return {
    warehouses: result.warehouses.map(
      normalizeWarehouse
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

export const getWarehouseOptions = async () => {
  return warehouseModel.findOptions()
}

export const getWarehouseById = async (value) => {
  const id = validateId(value)

  const warehouse =
    await warehouseModel.findById(id)

  if (!warehouse) {
    throw new AppError(
      'Warehouse not found',
      404
    )
  }

  return normalizeWarehouse(warehouse)
}

export const createWarehouse = async (data) => {
  const validatedData =
    validateWarehouse(data)

  try {
    const warehouse =
      await warehouseModel.create(validatedData)

    return normalizeWarehouse(warehouse)
  } catch (error) {
    handleDatabaseError(error)
  }
}

export const updateWarehouse = async (
  value,
  data
) => {
  const id = validateId(value)

  const validatedData =
    validateWarehouse(data)

  await getWarehouseById(id)

  try {
    const warehouse =
      await warehouseModel.update(
        id,
        validatedData
      )

    return normalizeWarehouse(warehouse)
  } catch (error) {
    handleDatabaseError(error)
  }
}

export const changeWarehouseStatus = async (
  value,
  isActive
) => {
  const id = validateId(value)

  if (typeof isActive !== 'boolean') {
    throw new AppError(
      'isActive must be a boolean',
      400
    )
  }

  return withTransaction(async (connection) => {
    const warehouse =
      await warehouseModel.findByIdForUpdate(
        id,
        connection
      )

    if (!warehouse) {
      throw new AppError(
        'Warehouse not found',
        404
      )
    }

    if (!isActive) {
      const totalUnits =
        await warehouseModel.getStockUnits(
          id,
          connection
        )

      if (totalUnits > 0) {
        throw new AppError(
          'Cannot deactivate a warehouse with available stock',
          409
        )
      }
    }

    const updatedWarehouse =
      await warehouseModel.updateStatus(
        id,
        isActive,
        connection
      )

    return normalizeWarehouse(
      updatedWarehouse
    )
  })
}
