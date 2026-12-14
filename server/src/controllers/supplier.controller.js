
import * as SupplierService from '../services/supplier.service.js'

export const getSuppliers = async (req, res) => {
  const data = await SupplierService.getSuppliers(
    req.query
  )

  res.status(200).json({
    success: true,
    data
  })
}

export const getSupplierOptions = async (
  req,
  res
) => {
  const data =
    await SupplierService.getSupplierOptions()

  res.status(200).json({
    success: true,
    data
  })
}

export const getSupplierById = async (
  req,
  res
) => {
  const data =
    await SupplierService.getSupplierById(
      req.params.id
    )

  res.status(200).json({
    success: true,
    data
  })
}

export const createSupplier = async (
  req,
  res
) => {
  const data =
    await SupplierService.createSupplier(
      req.body
    )

  res.status(201).json({
    success: true,
    message: 'Supplier created successfully',
    data
  })
}

export const updateSupplier = async (
  req,
  res
) => {
  const data =
    await SupplierService.updateSupplier(
      req.params.id,
      req.body
    )

  res.status(200).json({
    success: true,
    message: 'Supplier updated successfully',
    data
  })
}

export const changeSupplierStatus = async (
  req,
  res
) => {
  const data =
    await SupplierService.changeSupplierStatus(
      req.params.id,
      req.body?.isActive
    )

  res.status(200).json({
    success: true,
    message: data.isActive
      ? 'Supplier reactivated successfully'
      : 'Supplier deactivated successfully',
    data
  })
}

export const getSupplierProducts = async (
  req,
  res
) => {
  const data =
    await SupplierService.getSupplierProducts(
      req.params.id,
      req.query
    )

  res.status(200).json({
    success: true,
    data
  })
}

export const associateProduct = async (
  req,
  res
) => {
  const data =
    await SupplierService.associateProduct(
      req.params.id,
      req.body
    )

  res.status(201).json({
    success: true,
    message: 'Product associated successfully',
    data
  })
}

export const updateSupplierProductPrice = async (
  req,
  res
) => {
  const data =
    await SupplierService.updateSupplierProductPrice(
      req.params.id,
      req.params.productId,
      req.body
    )

  res.status(200).json({
    success: true,
    message: 'Supplier price updated successfully',
    data
  })
}

export const removeSupplierProduct = async (
  req,
  res
) => {
  await SupplierService.removeSupplierProduct(
    req.params.id,
    req.params.productId
  )

  res.status(200).json({
    success: true,
    message: 'Product association removed successfully'
  })
}
