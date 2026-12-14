
import * as productModel from '../models/product.model.js'

import AppError from '../utils/AppError.js'

import { withTransaction } from '../utils/transaction.js'

import {
  validateId,
  validateRequiredString,
  validateOptionalString,
  validateMoney,
  validateImageUrl,
  validatePagination
} from '../utils/validators.js'

const normalizeProduct = (product) => ({
  ...product,
  isActive: Boolean(product.isActive),
  categoryIsActive: Boolean(product.categoryIsActive)
})

const validateProduct = (data) => {
  if (
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data)
  ) {
    throw new AppError(
      'Invalid product data',
      400
    )
  }

  return {
    categoryId: validateId(
      data.categoryId,
      'category ID'
    ),

    sku: validateRequiredString(
      data.sku,
      'SKU',
      50
    ).toUpperCase(),

    barcode: validateOptionalString(
      data.barcode,
      'Barcode',
      100
    ),

    name: validateRequiredString(
      data.name,
      'Product name',
      150
    ),

    description: validateOptionalString(
      data.description,
      'Description',
      2000
    ),

    costPrice: validateMoney(
      data.costPrice,
      'Purchase price'
    ),

    salePrice: validateMoney(
      data.salePrice,
      'Selling price'
    ),

    imageUrl: validateImageUrl(data.imageUrl)
  }
}

const validateCategory = async (
  connection,
  categoryId,
  requireActive = true
) => {
  const [rows] = await connection.execute(
    `
      SELECT
        id,
        is_active AS isActive
      FROM categories
      WHERE id = ?
      FOR UPDATE
    `,
    [categoryId]
  )

  const category = rows[0]

  if (!category) {
    throw new AppError(
      'Category not found',
      404
    )
  }

  if (requireActive && !category.isActive) {
    throw new AppError(
      'Cannot assign an inactive category',
      409
    )
  }

  return category
}

const lockProduct = async (connection, id) => {
  const [rows] = await connection.execute(
    `
      SELECT
        id,
        category_id AS categoryId,
        is_active AS isActive
      FROM products
      WHERE id = ?
      FOR UPDATE
    `,
    [id]
  )

  if (!rows[0]) {
    throw new AppError(
      'Product not found',
      404
    )
  }

  return rows[0]
}

const handleDatabaseError = (error) => {
  if (error.code === 'ER_DUP_ENTRY') {
    throw new AppError(
      'A product with this SKU or barcode already exists',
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

export const getProducts = async (query) => {
  const { page, limit, offset } =
    validatePagination(query)

  const search = query.search ?? ''
  const status = query.status ?? 'all'

  if (
    typeof search !== 'string' ||
    search.length > 100
  ) {
    throw new AppError(
      'Invalid search value',
      400
    )
  }

  if (!['all', 'active', 'inactive'].includes(status)) {
    throw new AppError(
      'Invalid product status',
      400
    )
  }

  const categoryId =
    query.categoryId == null ||
    query.categoryId === '' ||
    query.categoryId === 'all'
      ? null
      : validateId(query.categoryId, 'category ID')

  const [result, summary] = await Promise.all([
    productModel.findAll({
      search: search.trim(),
      status,
      categoryId,
      limit,
      offset
    }),

    productModel.getSummary()
  ])

  return {
    products: result.products.map(normalizeProduct),

    summary,

    pagination: {
      page,
      limit,
      total: result.total,
      totalPages: Math.ceil(result.total / limit)
    }
  }
}

export const getProductById = async (value) => {
  const id = validateId(value, 'product ID')

  const product = await productModel.findById(id)

  if (!product) {
    throw new AppError(
      'Product not found',
      404
    )
  }

  return normalizeProduct(product)
}

export const createProduct = async (data) => {
  const validatedData = validateProduct(data)

  try {
    return await withTransaction(
      async (connection) => {
        await validateCategory(
          connection,
          validatedData.categoryId
        )

        const product = await productModel.create(
          validatedData,
          connection
        )

        return normalizeProduct(product)
      }
    )
  } catch (error) {
    handleDatabaseError(error)
  }
}

export const updateProduct = async (value, data) => {
  const id = validateId(value, 'product ID')
  const validatedData = validateProduct(data)

  try {
    return await withTransaction(
      async (connection) => {
        const existingProduct = await lockProduct(
          connection,
          id
        )

        const categoryChanged =
          existingProduct.categoryId !==
          validatedData.categoryId

        await validateCategory(
          connection,
          validatedData.categoryId,
          categoryChanged
        )

        const product = await productModel.update(
          id,
          validatedData,
          connection
        )

        return normalizeProduct(product)
      }
    )
  } catch (error) {
    handleDatabaseError(error)
  }
}

export const changeProductStatus = async (
  value,
  isActive
) => {
  const id = validateId(value, 'product ID')

  if (typeof isActive !== 'boolean') {
    throw new AppError(
      'isActive must be a boolean',
      400
    )
  }

  try {
    return await withTransaction(
      async (connection) => {
        const existingProduct = await lockProduct(
          connection,
          id
        )

        if (isActive && !existingProduct.isActive) {
          await validateCategory(
            connection,
            existingProduct.categoryId
          )
        }

        const product = await productModel.updateStatus(
          id,
          isActive,
          connection
        )

        return normalizeProduct(product)
      }
    )
  } catch (error) {
    handleDatabaseError(error)
  }
}
