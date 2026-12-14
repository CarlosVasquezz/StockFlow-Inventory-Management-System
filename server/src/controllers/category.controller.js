
import * as categoryService from '../services/category.service.js'
import AppError from '../utils/AppError.js'

const handleError = (res, error) => {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message
    })
  }

  console.error('Category error:', error)

  return res.status(500).json({
    success: false,
    message: 'Internal server error'
  })
}

export const getCategories = async (req, res) => {
  try {
    const data = await categoryService.getCategories(
      req.query
    )

    return res.status(200).json({
      success: true,
      data
    })
  } catch (error) {
    return handleError(res, error)
  }
}

export const getCategoryById = async (req, res) => {
  try {
    const data = await categoryService.getCategoryById(
      req.params.id
    )

    return res.status(200).json({
      success: true,
      data
    })
  } catch (error) {
    return handleError(res, error)
  }
}

export const createCategory = async (req, res) => {
  try {
    const data = await categoryService.createCategory(
      req.body
    )

    return res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data
    })
  } catch (error) {
    return handleError(res, error)
  }
}

export const updateCategory = async (req, res) => {
  try {
    const data = await categoryService.updateCategory(
      req.params.id,
      req.body
    )

    return res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      data
    })
  } catch (error) {
    return handleError(res, error)
  }
}

export const changeCategoryStatus = async (req, res) => {
  try {
    const data = await categoryService.changeCategoryStatus(
      req.params.id,
      req.body?.isActive
    )

    return res.status(200).json({
      success: true,
      message: 'Category status updated successfully',
      data
    })
  } catch (error) {
    return handleError(res, error)
  }
}

export const getCategoryOptions = async (req, res) => {
  try {
    const data = await categoryService.getCategoryOptions()

    return res.status(200).json({
      success: true,
      data
    })
  } catch (error) {
    return handleError(res, error)
  }
}