
import * as movementService
  from '../services/movement.service.js'

// GET /api/movements

export const getMovements = async (
  req,
  res
) => {
  const data =
    await movementService.getMovements(
      req.query
    )

  return res.status(200).json({
    success: true,
    data
  })
}

// GET /api/movements/:id

export const getMovementById = async (
  req,
  res
) => {
  const data =
    await movementService.getMovementById(
      req.params.id
    )

  return res.status(200).json({
    success: true,
    data
  })
}

// POST /api/movements

export const createMovement = async (
  req,
  res
) => {
  const data =
    await movementService.createMovement(
      req.body,
      req.user
    )

  return res.status(201).json({
    success: true,

    message:
      'Stock movement registered successfully',

    data
  })
}
