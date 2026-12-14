
import pool from '../config/database.js'

const inventoryFields = `
  i.id,
  i.product_id AS productId,
  p.name AS productName,
  p.sku,
  p.barcode,
  p.image_url AS imageUrl,
  p.is_active AS productIsActive,

  p.category_id AS categoryId,
  c.name AS categoryName,

  i.warehouse_id AS warehouseId,
  w.name AS warehouseName,
  w.is_active AS warehouseIsActive,

  i.quantity,
  i.minimum_stock AS minimumStock,

  p.cost_price AS costPrice,
  p.sale_price AS salePrice,

  CAST(
    i.quantity * p.cost_price
    AS DECIMAL(24, 2)
  ) AS inventoryValue,

  CASE
    WHEN i.quantity = 0
      THEN 'out_of_stock'
    WHEN i.quantity <= i.minimum_stock
      THEN 'low_stock'
    ELSE 'in_stock'
  END AS stockStatus,

  i.updated_at AS updatedAt
`

const inventoryJoins = `
  FROM inventory i

  INNER JOIN products p
    ON p.id = i.product_id

  INNER JOIN categories c
    ON c.id = p.category_id

  INNER JOIN warehouses w
    ON w.id = i.warehouse_id
`

// Get inventory records

export const findAll = async ({
  search,
  warehouseId,
  categoryId,
  productId,
  stockStatus,
  limit,
  offset
}) => {
  const conditions = []
  const params = []

  if (search) {
    conditions.push(`
      (
        p.name LIKE ?
        OR p.sku LIKE ?
        OR p.barcode LIKE ?
      )
    `)

    const searchValue = `%${search}%`

    params.push(
      searchValue,
      searchValue,
      searchValue
    )
  }

  if (warehouseId !== null) {
    conditions.push('i.warehouse_id = ?')
    params.push(warehouseId)
  }

  if (categoryId !== null) {
    conditions.push('p.category_id = ?')
    params.push(categoryId)
  }

  if (productId !== null) {
    conditions.push('i.product_id = ?')
    params.push(productId)
  }

  switch (stockStatus) {
    case 'out_of_stock':
      conditions.push('i.quantity = 0')
      break

    case 'low_stock':
      conditions.push(`
        i.quantity > 0
        AND i.quantity <= i.minimum_stock
      `)
      break

    case 'in_stock':
      conditions.push(`
        i.quantity > i.minimum_stock
      `)
      break
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : ''

  const [rows] = await pool.execute(
    `
      SELECT ${inventoryFields}

      ${inventoryJoins}

      ${whereClause}

      ORDER BY
        p.name ASC,
        w.name ASC,
        i.id ASC

      LIMIT ? OFFSET ?
    `,
    [...params, limit, offset]
  )

  const [countRows] = await pool.execute(
    `
      SELECT COUNT(*) AS total

      ${inventoryJoins}

      ${whereClause}
    `,
    params
  )

  return {
    inventory: rows,
    total: Number(countRows[0].total)
  }
}

// Get inventory by ID

export const findById = async (
  id,
  db = pool
) => {
  const [rows] = await db.execute(
    `
      SELECT ${inventoryFields}

      ${inventoryJoins}

      WHERE i.id = ?

      LIMIT 1
    `,
    [id]
  )

  return rows[0] ?? null
}

// Find product-warehouse combination

export const findByProductAndWarehouse = async (
  productId,
  warehouseId,
  db = pool
) => {
  const [rows] = await db.execute(
    `
      SELECT
        id,
        product_id AS productId,
        warehouse_id AS warehouseId,
        quantity,
        minimum_stock AS minimumStock

      FROM inventory

      WHERE product_id = ?
        AND warehouse_id = ?

      LIMIT 1
    `,
    [productId, warehouseId]
  )

  return rows[0] ?? null
}

// Register inventory with zero stock

export const create = async (
  {
    productId,
    warehouseId,
    minimumStock
  },
  db = pool
) => {
  const [result] = await db.execute(
    `
      INSERT INTO inventory (
        product_id,
        warehouse_id,
        quantity,
        minimum_stock
      )

      VALUES (?, ?, 0, ?)
    `,
    [
      productId,
      warehouseId,
      minimumStock
    ]
  )

  return findById(result.insertId, db)
}

// Update minimum stock

export const updateMinimumStock = async (
  id,
  minimumStock,
  db = pool
) => {
  await db.execute(
    `
      UPDATE inventory

      SET minimum_stock = ?

      WHERE id = ?
    `,
    [minimumStock, id]
  )

  return findById(id, db)
}

// Global inventory statistics

export const getSummary = async () => {
  const [rows] = await pool.execute(`
    SELECT
      COUNT(*) AS totalRecords,

      COUNT(
        DISTINCT i.product_id
      ) AS totalProducts,

      COUNT(
        DISTINCT i.warehouse_id
      ) AS totalWarehouses,

      COALESCE(
        SUM(i.quantity),
        0
      ) AS totalUnits,

      COALESCE(
        SUM(
          i.quantity * p.cost_price
        ),
        0.00
      ) AS inventoryValue,

      COALESCE(
        SUM(
          i.quantity > i.minimum_stock
        ),
        0
      ) AS inStock,

      COALESCE(
        SUM(
          i.quantity > 0
          AND i.quantity <= i.minimum_stock
        ),
        0
      ) AS lowStock,

      COALESCE(
        SUM(i.quantity = 0),
        0
      ) AS outOfStock

    FROM inventory i

    INNER JOIN products p
      ON p.id = i.product_id
  `)

  const summary = rows[0]

  return {
    totalRecords: Number(summary.totalRecords),

    totalProducts: Number(summary.totalProducts),

    totalWarehouses: Number(
      summary.totalWarehouses
    ),

    totalUnits: Number(summary.totalUnits),

    inventoryValue: String(
      summary.inventoryValue
    ),

    inStock: Number(summary.inStock),

    lowStock: Number(summary.lowStock),

    outOfStock: Number(summary.outOfStock)
  }
}
