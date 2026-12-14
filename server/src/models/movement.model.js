
import pool from '../config/database.js'

const movementFields = `
  CAST(sm.id AS CHAR) AS id,
  sm.product_id AS productId,
  sm.warehouse_id AS warehouseId,
  sm.user_id AS userId,

  p.name AS productName,
  p.sku,
  p.barcode,
  p.image_url AS imageUrl,

  w.name AS warehouseName,

  u.full_name AS userName,

  sm.movement_type AS movementType,
  sm.quantity,
  sm.previous_stock AS previousStock,
  sm.new_stock AS newStock,

  sm.reference,
  sm.notes,
  sm.created_at AS createdAt
`

const movementJoins = `
  FROM stock_movements sm

  INNER JOIN products p
    ON p.id = sm.product_id

  INNER JOIN warehouses w
    ON w.id = sm.warehouse_id

  INNER JOIN users u
    ON u.id = sm.user_id
`

// Normalize movement quantities

const normalizeMovement = movement => ({
  ...movement,
  quantity: Number(movement.quantity),
  previousStock: Number(movement.previousStock),
  newStock: Number(movement.newStock)
})

// Build dynamic filters

const buildFilters = ({
  search = '',
  movementType = 'all',
  warehouseId = null,
  productId = null,
  userId = null,
  dateFrom = null,
  dateTo = null
} = {}) => {
  const conditions = []
  const params = []

  if (search) {
    const value = `%${search}%`

    conditions.push(`
      (
        p.name LIKE ?
        OR p.sku LIKE ?
        OR p.barcode LIKE ?
        OR sm.reference LIKE ?
        OR u.full_name LIKE ?
      )
    `)

    params.push(
      value,
      value,
      value,
      value,
      value
    )
  }

  if (movementType !== 'all') {
    conditions.push('sm.movement_type = ?')
    params.push(movementType)
  }

  if (warehouseId !== null) {
    conditions.push('sm.warehouse_id = ?')
    params.push(warehouseId)
  }

  if (productId !== null) {
    conditions.push('sm.product_id = ?')
    params.push(productId)
  }

  if (userId !== null) {
    conditions.push('sm.user_id = ?')
    params.push(userId)
  }

  if (dateFrom) {
    conditions.push('sm.created_at >= ?')
    params.push(dateFrom)
  }

  if (dateTo) {
    conditions.push(`
      sm.created_at < DATE_ADD(?, INTERVAL 1 DAY)
    `)

    params.push(dateTo)
  }

  const where = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : ''

  return { where, params }
}

// Get movements with pagination

export const findAll = async ({
  limit = 10,
  offset = 0,
  ...filters
}) => {
  const { where, params } = buildFilters(filters)

  const [rows] = await pool.execute(
    `
      SELECT ${movementFields}

      ${movementJoins}

      ${where}

      ORDER BY
        sm.created_at DESC,
        sm.id DESC

      LIMIT ? OFFSET ?
    `,
    [...params, limit, offset]
  )

  const [countRows] = await pool.execute(
    `
      SELECT COUNT(*) AS total

      ${movementJoins}

      ${where}
    `,
    params
  )

  return {
    movements: rows.map(normalizeMovement),
    total: Number(countRows[0].total)
  }
}

// Get movement by ID

export const findById = async (
  id,
  db = pool
) => {
  const [rows] = await db.execute(
    `
      SELECT ${movementFields}

      ${movementJoins}

      WHERE sm.id = ?

      LIMIT 1
    `,
    [id]
  )

  return rows[0]
    ? normalizeMovement(rows[0])
    : null
}

// Resolve inventory identity

export const findInventoryIdentity = async (
  inventoryId,
  db = pool
) => {
  const [rows] = await db.execute(
    `
      SELECT
        id,
        product_id AS productId,
        warehouse_id AS warehouseId

      FROM inventory

      WHERE id = ?

      LIMIT 1
    `,
    [inventoryId]
  )

  return rows[0] || null
}

// Lock product

export const lockProduct = async (
  productId,
  connection
) => {
  const [rows] = await connection.execute(
    `
      SELECT
        id,
        name,
        is_active AS isActive

      FROM products

      WHERE id = ?

      FOR UPDATE
    `,
    [productId]
  )

  return rows[0] || null
}

// Lock warehouse

export const lockWarehouse = async (
  warehouseId,
  connection
) => {
  const [rows] = await connection.execute(
    `
      SELECT
        id,
        name,
        is_active AS isActive

      FROM warehouses

      WHERE id = ?

      FOR UPDATE
    `,
    [warehouseId]
  )

  return rows[0] || null
}

// Lock inventory record

export const lockInventory = async (
  inventoryId,
  connection
) => {
  const [rows] = await connection.execute(
    `
      SELECT
        id,
        product_id AS productId,
        warehouse_id AS warehouseId,
        quantity,
        minimum_stock AS minimumStock

      FROM inventory

      WHERE id = ?

      FOR UPDATE
    `,
    [inventoryId]
  )

  return rows[0] || null
}

// Update inventory quantity

export const updateInventoryQuantity = async (
  inventoryId,
  quantity,
  connection
) => {
  const [result] = await connection.execute(
    `
      UPDATE inventory

      SET quantity = ?

      WHERE id = ?
    `,
    [quantity, inventoryId]
  )

  return result.affectedRows
}

// Insert movement

export const create = async (
  data,
  connection
) => {
  await connection.execute(
    `
      INSERT INTO stock_movements (
        product_id,
        warehouse_id,
        user_id,
        movement_type,
        quantity,
        previous_stock,
        new_stock,
        reference,
        notes
      )

      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      data.productId,
      data.warehouseId,
      data.userId,
      data.movementType,
      data.quantity,
      data.previousStock,
      data.newStock,
      data.reference,
      data.notes
    ]
  )

  const [rows] = await connection.execute(
    `
      SELECT
        CAST(LAST_INSERT_ID() AS CHAR) AS id
    `
  )

  return rows[0].id
}

// Get movement statistics

export const getSummary = async () => {
  const [rows] = await pool.execute(`
    SELECT
      COUNT(*) AS totalMovements,

      COUNT(
        CASE
          WHEN movement_type = 'IN'
          THEN 1
        END
      ) AS inMovements,

      COUNT(
        CASE
          WHEN movement_type = 'OUT'
          THEN 1
        END
      ) AS outMovements,

      COUNT(
        CASE
          WHEN movement_type = 'ADJUSTMENT'
          THEN 1
        END
      ) AS adjustmentMovements,

      COALESCE(
        SUM(
          CASE
            WHEN movement_type = 'IN'
            THEN quantity
            ELSE 0
          END
        ),
        0
      ) AS totalUnitsIn,

      COALESCE(
        SUM(
          CASE
            WHEN movement_type = 'OUT'
            THEN ABS(quantity)
            ELSE 0
          END
        ),
        0
      ) AS totalUnitsOut,

      COALESCE(
        SUM(
          CASE
            WHEN movement_type = 'ADJUSTMENT'
            THEN quantity
            ELSE 0
          END
        ),
        0
      ) AS netAdjustmentUnits

    FROM stock_movements
  `)

  const summary = rows[0]

  return Object.fromEntries(
    Object.entries(summary).map(
      ([key, value]) => [key, Number(value)]
    )
  )
}
