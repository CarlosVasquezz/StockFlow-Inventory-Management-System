
import pool from '../config/database.js'

const baseSelect = `
  SELECT
    ps.product_id AS productId,
    ps.supplier_id AS supplierId,
    ps.supplier_price AS supplierPrice,
    ps.created_at AS createdAt,
    p.name AS productName,
    p.sku,
    p.barcode,
    p.image_url AS imageUrl,
    p.cost_price AS costPrice,
    p.sale_price AS salePrice,
    p.is_active AS productIsActive,
    s.name AS supplierName,
    s.is_active AS supplierIsActive
  FROM product_suppliers ps
  INNER JOIN products p
    ON p.id = ps.product_id
  INNER JOIN suppliers s
    ON s.id = ps.supplier_id
`

const normalizeAssociation = (row) => {
  if (!row) return null

  return {
    ...row,
    productIsActive: Boolean(row.productIsActive),
    supplierIsActive: Boolean(row.supplierIsActive)
  }
}

export const findBySupplierId = async (
  supplierId,
  {
    search = '',
    limit = 10,
    offset = 0
  } = {}
) => {
  const conditions = [
    'ps.supplier_id = ?'
  ]

  const params = [supplierId]

  if (search) {
    const pattern = `%${search}%`

    conditions.push(`
      (
        p.name LIKE ?
        OR p.sku LIKE ?
        OR p.barcode LIKE ?
      )
    `)

    params.push(
      pattern,
      pattern,
      pattern
    )
  }

  const whereClause = `
    WHERE ${conditions.join(' AND ')}
  `

  const [rows] = await pool.execute(
    `
      ${baseSelect}
      ${whereClause}
      ORDER BY p.name ASC, p.id ASC
      LIMIT ? OFFSET ?
    `,
    [...params, limit, offset]
  )

  const [countRows] = await pool.execute(
    `
      SELECT COUNT(*) AS total
      FROM product_suppliers ps
      INNER JOIN products p
        ON p.id = ps.product_id
      ${whereClause}
    `,
    params
  )

  return {
    products: rows.map(normalizeAssociation),
    total: Number(countRows[0].total)
  }
}

export const findAssociation = async (
  supplierId,
  productId,
  db = pool
) => {
  const [rows] = await db.execute(
    `
      ${baseSelect}
      WHERE ps.supplier_id = ?
        AND ps.product_id = ?
      LIMIT 1
    `,
    [supplierId, productId]
  )

  return normalizeAssociation(rows[0])
}

export const findSupplierForUpdate = async (
  supplierId,
  connection
) => {
  const [rows] = await connection.execute(
    `
      SELECT id, is_active AS isActive
      FROM suppliers
      WHERE id = ?
      FOR UPDATE
    `,
    [supplierId]
  )

  return rows[0] ?? null
}

export const findProductForUpdate = async (
  productId,
  connection
) => {
  const [rows] = await connection.execute(
    `
      SELECT id, is_active AS isActive
      FROM products
      WHERE id = ?
      FOR UPDATE
    `,
    [productId]
  )

  return rows[0] ?? null
}

export const create = async (
  {
    supplierId,
    productId,
    supplierPrice
  },
  db = pool
) => {
  await db.execute(
    `
      INSERT INTO product_suppliers (
        supplier_id,
        product_id,
        supplier_price
      )
      VALUES (?, ?, ?)
    `,
    [
      supplierId,
      productId,
      supplierPrice
    ]
  )
}

export const updatePrice = async (
  supplierId,
  productId,
  supplierPrice,
  db = pool
) => {
  await db.execute(
    `
      UPDATE product_suppliers
      SET supplier_price = ?
      WHERE supplier_id = ?
        AND product_id = ?
    `,
    [
      supplierPrice,
      supplierId,
      productId
    ]
  )
}

export const remove = async (
  supplierId,
  productId,
  db = pool
) => {
  const [result] = await db.execute(
    `
      DELETE FROM product_suppliers
      WHERE supplier_id = ?
        AND product_id = ?
    `,
    [supplierId, productId]
  )

  return result.affectedRows
}
