
import pool from '../config/database.js'

const productFields = `
  p.id,
  p.category_id AS categoryId,
  c.name AS categoryName,
  c.is_active AS categoryIsActive,
  p.sku,
  p.barcode,
  p.name,
  p.description,
  p.cost_price AS costPrice,
  p.sale_price AS salePrice,
  p.image_url AS imageUrl,
  p.is_active AS isActive,
  p.created_at AS createdAt,
  p.updated_at AS updatedAt
`

export const findAll = async ({
  search,
  status,
  categoryId,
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

    const term = `%${search}%`

    params.push(term, term, term)
  }

  if (status !== 'all') {
    conditions.push('p.is_active = ?')

    params.push(status === 'active' ? 1 : 0)
  }

  if (categoryId !== null) {
    conditions.push('p.category_id = ?')

    params.push(categoryId)
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : ''

  const [rows] = await pool.execute(
    `
      SELECT ${productFields}
      FROM products p
      INNER JOIN categories c
        ON p.category_id = c.id
      ${whereClause}
      ORDER BY p.name ASC, p.id ASC
      LIMIT ? OFFSET ?
    `,
    [...params, limit, offset]
  )

  const [countRows] = await pool.execute(
    `
      SELECT COUNT(*) AS total
      FROM products p
      ${whereClause}
    `,
    params
  )

  return {
    products: rows,
    total: Number(countRows[0].total)
  }
}

export const findById = async (
  id,
  db = pool
) => {
  const [rows] = await db.execute(
    `
      SELECT ${productFields}
      FROM products p
      INNER JOIN categories c
        ON p.category_id = c.id
      WHERE p.id = ?
      LIMIT 1
    `,
    [id]
  )

  return rows[0] || null
}

export const create = async (
  data,
  db = pool
) => {
  const [result] = await db.execute(
    `
      INSERT INTO products (
        category_id,
        sku,
        barcode,
        name,
        description,
        cost_price,
        sale_price,
        image_url
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      data.categoryId,
      data.sku,
      data.barcode,
      data.name,
      data.description,
      data.costPrice,
      data.salePrice,
      data.imageUrl
    ]
  )

  return findById(result.insertId, db)
}

export const update = async (
  id,
  data,
  db = pool
) => {
  await db.execute(
    `
      UPDATE products
      SET
        category_id = ?,
        sku = ?,
        barcode = ?,
        name = ?,
        description = ?,
        cost_price = ?,
        sale_price = ?,
        image_url = ?
      WHERE id = ?
    `,
    [
      data.categoryId,
      data.sku,
      data.barcode,
      data.name,
      data.description,
      data.costPrice,
      data.salePrice,
      data.imageUrl,
      id
    ]
  )

  return findById(id, db)
}

export const updateStatus = async (
  id,
  isActive,
  db = pool
) => {
  await db.execute(
    `
      UPDATE products
      SET is_active = ?
      WHERE id = ?
    `,
    [isActive ? 1 : 0, id]
  )

  return findById(id, db)
}

export const getSummary = async () => {
  const [rows] = await pool.execute(`
    SELECT
      COUNT(*) AS total,
      COALESCE(SUM(is_active = 1), 0) AS active,
      COALESCE(SUM(is_active = 0), 0) AS inactive
    FROM products
  `)

  return {
    total: Number(rows[0].total),
    active: Number(rows[0].active),
    inactive: Number(rows[0].inactive)
  }
}
