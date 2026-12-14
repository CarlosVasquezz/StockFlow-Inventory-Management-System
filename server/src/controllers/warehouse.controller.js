
import * as warehouseService from '../services/warehouse.service.js'

export const getWarehouses = async (req, res) => {
  const data =
    await warehouseService.getWarehouses(
      req.query
    )

  res.status(200).json({
    success: true,
    data
  })
}

export const getWarehouseOptions = async (
  req,
  res
) => {
  const data =
    await warehouseService.getWarehouseOptions()

  res.status(200).json({
    success: true,
    data
  })
}

export const getWarehouseById = async (
  req,
  res
) => {
  const data =
    await warehouseService.getWarehouseById(
      req.params.id
    )

  res.status(200).json({
    success: true,
    data
  })
}

export const createWarehouse = async (
  req,
  res
) => {
  const data =
    await warehouseService.createWarehouse(
      req.body
    )

  res.status(201).json({
    success: true,
    message: 'Warehouse created successfully',
    data
  })
}

export const updateWarehouse = async (
  req,
  res
) => {
  const data =
    await warehouseService.updateWarehouse(
      req.params.id,
      req.body
    )

  res.status(200).json({
    success: true,
    message: 'Warehouse updated successfully',
    data
  })
}

export const changeWarehouseStatus = async (
  req,
  res
) => {
  const data =
    await warehouseService.changeWarehouseStatus(
      req.params.id,
      req.body?.isActive
    )

  res.status(200).json({
    success: true,
    message: 'Warehouse status updated successfully',
    data
  })
}
