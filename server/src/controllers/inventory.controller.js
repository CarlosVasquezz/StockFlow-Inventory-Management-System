
import * as inventoryService
  from '../services/inventory.service.js'

// GET /api/inventory

export const getInventory = async (
  req,
  res
) => {
  const data =
    await inventoryService.getInventory(
      req.query
    )

  return res.status(200).json({
    success: true,
    data
  })
}

// GET /api/inventory/:id

export const getInventoryById = async (
  req,
  res
) => {
  const data =
    await inventoryService.getInventoryById(
      req.params.id
    )

  return res.status(200).json({
    success: true,
    data
  })
}

// POST /api/inventory

export const createInventory = async (
  req,
  res
) => {
  const data =
    await inventoryService.createInventory(
      req.body
    )

  return res.status(201).json({
    success: true,

    message:
      'Inventory record created successfully',

    data
  })
}

// PATCH /api/inventory/:id/minimum-stock

export const changeMinimumStock = async (
  req,
  res
) => {
  const data =
    await inventoryService.changeMinimumStock(
      req.params.id,
      req.body
    )

  return res.status(200).json({
    success: true,

    message:
      'Minimum stock updated successfully',

    data
  })
}
