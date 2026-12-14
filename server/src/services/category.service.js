
import * as categoryModel from '../models/category.model.js'
import AppError from '../utils/AppError.js'

const validateId = (value) => {
  const id = Number(value)

  if (
    !/^\d+$/.test(String(value)) ||
    !Number.isSafeInteger(id) ||
    id < 1 ||
    id > 4294967295
  ) {
    throw new AppError('Invalid category ID', 400)
  }

  return id
}

const validateCategory = (data) => {
  if (
    !data ||
    typeof data.name !== 'string' ||
    !data.name.trim()
  ) {
    throw new AppError(
      'Category name is required',
      400
    )
  }

  const name = data.name.trim()

  if (name.length > 100) {
    throw new AppError(
      'Category name cannot exceed 100 characters',
      400
    )
  }

  if (
    data.description != null &&
    typeof data.description !== 'string'
  ) {
    throw new AppError(
      'Description must be a string',
      400
    )
  }

  const description =
    data.description?.trim() || null

  if (description && description.length > 1000) {
    throw new AppError(
      'Description cannot exceed 1000 characters',
      400
    )
  }

  return { name, description }
}

const handleDatabaseError = (error) => {
  if (error.code === 'ER_DUP_ENTRY') {
    throw new AppError(
      'A category with this name already exists',
      409
    )
  }

  throw error
}

const normalizeCategory = (category) => ({
  ...category,
  isActive: Boolean(category.isActive),
  productCount: Number(category.productCount)
})

export const getCategories = async (query) => {
  const page = Number(query.page ?? 1)
  const limit = Number(query.limit ?? 10)
  const status = query.status ?? 'all'
  const search = query.search ?? ''

  if (!Number.isSafeInteger(page) || page < 1) {
    throw new AppError('Invalid page number', 400)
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

  if (!['all', 'active', 'inactive'].includes(status)) {
    throw new AppError('Invalid category status', 400)
  }

  if (
    typeof search !== 'string' ||
    search.length > 100
  ) {
    throw new AppError('Invalid search value', 400)
  }

  const offset = (page - 1) * limit

  if (!Number.isSafeInteger(offset)) {
    throw new AppError('Invalid pagination offset', 400)
  }

  const [result, summary] = await Promise.all([
    categoryModel.findAll({
      search: search.trim(),
      status,
      limit,
      offset
    }),
    categoryModel.getSummary()
  ])

  return {
    categories: result.categories.map(normalizeCategory),
    summary,
    pagination: {
      page,
      limit,
      total: result.total,
      totalPages: Math.ceil(result.total / limit)
    }
  }
}

export const getCategoryById = async (value) => {
  const id = validateId(value)

  const category = await categoryModel.findById(id)

  if (!category) {
    throw new AppError('Category not found', 404)
  }

  return normalizeCategory(category)
}

export const createCategory = async (data) => {
  const validatedData = validateCategory(data)

  try {
    const category = await categoryModel.create(
      validatedData
    )

    return normalizeCategory(category)
  } catch (error) {
    handleDatabaseError(error)
  }
}

export const updateCategory = async (value, data) => {
  const id = validateId(value)
  const validatedData = validateCategory(data)

  await getCategoryById(id)

  try {
    const category = await categoryModel.update(
      id,
      validatedData
    )

    return normalizeCategory(category)
  } catch (error) {
    handleDatabaseError(error)
  }
}

export const changeCategoryStatus = async (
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

  await getCategoryById(id)

  const category = await categoryModel.updateStatus(
    id,
    isActive
  )

  return normalizeCategory(category)
}

export const getCategoryOptions = async () => {
  return categoryModel.findOptions()
}
