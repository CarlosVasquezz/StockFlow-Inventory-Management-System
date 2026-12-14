
import pool from '../config/database.js'

import * as Supplier from '../models/supplier.model.js'

import * as ProductSupplier from '../models/productSupplier.model.js'

import AppError from '../utils/AppError.js'

// Validation helpers

const validateId = (value, field = 'ID') => {
  if (
    !['string', 'number'].includes(typeof value) ||
    !/^\d+$/.test(String(value))
  ) {
    throw new AppError(`Invalid ${field}`, 400)
  }

  const id = Number(value)

  if (
    !Number.isSafeInteger(id) ||
    id <= 0 ||
    id > 4294967295
  ) {
    throw new AppError(`Invalid ${field}`, 400)
  }

  return id
}

const validateText = (
  value,
  field,
  maxLength,
  required = false
) => {
  if (value == null) {
    if (required) {
      throw new AppError(
        `${field} is required`,
        400
      )
    }

    return null
  }

  if (typeof value !== 'string') {
    throw new AppError(
      `${field} must be a string`,
      400
    )
  }

  const text = value.trim()

  if (!text) {
    if (required) {
      throw new AppError(
        `${field} is required`,
        400
      )
    }

    return null
  }

  if (text.length > maxLength) {
    throw new AppError(
      `${field} must not exceed ${maxLength} characters`,
      400
    )
  }

  return text
}

const validateEmail = (value) => {
  const email = validateText(
    value,
    'Email',
    150
  )

  if (!email) return null

  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  if (!pattern.test(email)) {
    throw new AppError(
      'Invalid email address',
      400
    )
  }

  return email.toLowerCase()
}

const validateSupplierData = (data = {}) => {
  if (
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data)
  ) {
    throw new AppError(
      'Invalid supplier data',
      400
    )
  }

  return {
    name: validateText(
      data.name,
      'Supplier name',
      150,
      true
    ),

    contactName: validateText(
      data.contactName,
      'Contact name',
      150
    ),

    email: validateEmail(data.email),

    phone: validateText(
      data.phone,
      'Phone',
      30
    ),

    address: validateText(
      data.address,
      'Address',
      255
    )
  }
}

const validatePrice = (value) => {
  if (value === null) return null

  if (
    !['number', 'string'].includes(typeof value)
  ) {
    throw new AppError(
      'Invalid supplier price',
      400
    )
  }

  const price = String(value).trim()

  if (!/^\d{1,10}(\.\d{1,2})?$/.test(price)) {
    throw new AppError(
      'Supplier price must be a non-negative amount with up to two decimal places',
      400
    )
  }

  return price
}

const validatePagination = (query = {}) => {
  const page = validateId(
    query.page ?? 1,
    'page'
  )

  const limit = validateId(
    query.limit ?? 10,
    'limit'
  )

  if (limit > 100) {
    throw new AppError(
      'Limit must not exceed 100',
      400
    )
  }

  const offset = (page - 1) * limit

  const search = validateText(
    query.search ?? '',
    'Search',
    150
  ) ?? ''

  return {
    page,
    limit,
    offset,
    search
  }
}

const buildPagination = (
  page,
  limit,
  total
) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit)
})

// Supplier operations

export const getSuppliers = async (
  query = {}
) => {
  const {
    page,
    limit,
    offset,
    search
  } = validatePagination(query)

  const status = query.status ?? 'all'

  if (
    !['all', 'active', 'inactive'].includes(status)
  ) {
    throw new AppError(
      'Invalid supplier status',
      400
    )
  }

  const [result, summary] = await Promise.all([
    Supplier.findAll({
      search,
      status,
      limit,
      offset
    }),

    Supplier.getSummary()
  ])

  return {
    suppliers: result.suppliers,
    summary,
    pagination: buildPagination(
      page,
      limit,
      result.total
    )
  }
}

export const getSupplierById = async (value) => {
  const id = validateId(
    value,
    'supplier ID'
  )

  const supplier = await Supplier.findById(id)

  if (!supplier) {
    throw new AppError(
      'Supplier not found',
      404
    )
  }

  return supplier
}

export const getSupplierOptions = async () => {
  return Supplier.findOptions()
}

export const createSupplier = async (data) => {
  const validated = validateSupplierData(data)

  const id = await Supplier.create(validated)

  return getSupplierById(id)
}

export const updateSupplier = async (
  value,
  data
) => {
  const supplier = await getSupplierById(value)

  const validated = validateSupplierData(data)

  await Supplier.update(
    supplier.id,
    validated
  )

  return getSupplierById(supplier.id)
}

export const changeSupplierStatus = async (
  value,
  isActive
) => {
  if (typeof isActive !== 'boolean') {
    throw new AppError(
      'isActive must be a boolean',
      400
    )
  }

  const supplier = await getSupplierById(value)

  await Supplier.updateStatus(
    supplier.id,
    isActive
  )

  return getSupplierById(supplier.id)
}

// Product association operations

export const getSupplierProducts = async (
  value,
  query = {}
) => {
  const supplier = await getSupplierById(value)

  const {
    page,
    limit,
    offset,
    search
  } = validatePagination(query)

  const result = await ProductSupplier.findBySupplierId(
    supplier.id,
    {
      search,
      limit,
      offset
    }
  )

  return {
    supplier,
    products: result.products,
    pagination: buildPagination(
      page,
      limit,
      result.total
    )
  }
}

export const associateProduct = async (
  supplierValue,
  data = {}
) => {
  const supplierId = validateId(
    supplierValue,
    'supplier ID'
  )

  const productId = validateId(
    data?.productId,
    'product ID'
  )

  const supplierPrice = validatePrice(
    data?.supplierPrice ?? null
  )

  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()

    // Always lock supplier before product.

    const supplier =
      await ProductSupplier.findSupplierForUpdate(
        supplierId,
        connection
      )

    if (!supplier) {
      throw new AppError(
        'Supplier not found',
        404
      )
    }

    if (!supplier.isActive) {
      throw new AppError(
        'Cannot associate products with an inactive supplier',
        409
      )
    }

    const product =
      await ProductSupplier.findProductForUpdate(
        productId,
        connection
      )

    if (!product) {
      throw new AppError(
        'Product not found',
        404
      )
    }

    if (!product.isActive) {
      throw new AppError(
        'Cannot associate an inactive product',
        409
      )
    }

    const existing =
      await ProductSupplier.findAssociation(
        supplierId,
        productId,
        connection
      )

    if (existing) {
      throw new AppError(
        'Product is already associated with this supplier',
        409
      )
    }

    await ProductSupplier.create(
      {
        supplierId,
        productId,
        supplierPrice
      },
      connection
    )

    const association =
      await ProductSupplier.findAssociation(
        supplierId,
        productId,
        connection
      )

    await connection.commit()

    return association
  } catch (error) {
    await connection.rollback()

    if (error.code === 'ER_DUP_ENTRY') {
      throw new AppError(
        'Product is already associated with this supplier',
        409
      )
    }

    throw error
  } finally {
    connection.release()
  }
}

export const updateSupplierProductPrice = async (
  supplierValue,
  productValue,
  data = {}
) => {
  const supplierId = validateId(
    supplierValue,
    'supplier ID'
  )

  const productId = validateId(
    productValue,
    'product ID'
  )

  if (
    !data ||
    !Object.hasOwn(data, 'supplierPrice')
  ) {
    throw new AppError(
      'supplierPrice is required',
      400
    )
  }

  const supplierPrice = validatePrice(
    data.supplierPrice
  )

  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()

    const supplier =
      await ProductSupplier.findSupplierForUpdate(
        supplierId,
        connection
      )

    if (!supplier) {
      throw new AppError(
        'Supplier not found',
        404
      )
    }

    const product =
      await ProductSupplier.findProductForUpdate(
        productId,
        connection
      )

    if (!product) {
      throw new AppError(
        'Product not found',
        404
      )
    }

    const association =
      await ProductSupplier.findAssociation(
        supplierId,
        productId,
        connection
      )

    if (!association) {
      throw new AppError(
        'Product association not found',
        404
      )
    }

    if (!supplier.isActive || !product.isActive) {
      throw new AppError(
        'Cannot update prices for inactive suppliers or products',
        409
      )
    }

    await ProductSupplier.updatePrice(
      supplierId,
      productId,
      supplierPrice,
      connection
    )

    const updated =
      await ProductSupplier.findAssociation(
        supplierId,
        productId,
        connection
      )

    await connection.commit()

    return updated
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

export const removeSupplierProduct = async (
  supplierValue,
  productValue
) => {
  const supplierId = validateId(
    supplierValue,
    'supplier ID'
  )

  const productId = validateId(
    productValue,
    'product ID'
  )

  const affectedRows = await ProductSupplier.remove(
    supplierId,
    productId
  )

  if (!affectedRows) {
    throw new AppError(
      'Product association not found',
      404
    )
  }
}
