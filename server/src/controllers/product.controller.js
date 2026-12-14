
import * as productService from '../services/product.service.js'

import AppError from '../utils/AppError.js'

const handleError = (res, error) => {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message
    })
  }

  console.error('Product error:', error)

  return res.status(500).json({
    success: false,
    message: 'Internal server error'
  })
}

export const getProducts = async (req, res) => {
  try {
    const data = await productService.getProducts(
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

export const getProductById = async (req, res) => {
  try {
    const data = await productService.getProductById(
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

export const createProduct = async (req, res) => {
  try {
    const data = await productService.createProduct(
      req.body
    )

    return res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data
    })
  } catch (error) {
    return handleError(res, error)
  }
}

export const updateProduct = async (req, res) => {
  try {
    const data = await productService.updateProduct(
      req.params.id,
      req.body
    )

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data
    })
  } catch (error) {
    return handleError(res, error)
  }
}

export const changeProductStatus = async (req, res) => {
  try {
    const data = await productService.changeProductStatus(
      req.params.id,
      req.body?.isActive
    )

    return res.status(200).json({
      success: true,
      message: 'Product status updated successfully',
      data
    })
  } catch (error) {
    return handleError(res, error)
  }
}
