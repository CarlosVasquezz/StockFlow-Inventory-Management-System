
import pool from '../config/database.js'

const baseSelect = `
  SELECT
    s.id,
    s.name,
    s.contact_name AS contactName,
    s.email,
    s.phone,
    s.address,
    s.is_active AS isActive,
    s.created_at AS createdAt,
    s.updated_at AS updatedAt,
    (
      SELECT COUNT(*)
      FROM product_suppliers ps
      WHERE ps.supplier_id = s.id
    ) AS productCount
  FROM suppliers s
`

const normalizeSupplier = (supplier) => {
  if (!supplier) return null

  return {
    ...supplier,
    isActive: Boolean(supplier.isActive),
    productCount: Number(supplier.productCount)
  }
}

export const findAll = async ({
  search = '',
  status = 'all',
  limit = 10,
  offset = 0
}) => {
  const conditions = []
  const params = []

  if (search) {
    const pattern = `%${search}%`

    conditions.push(`
      (
        s.name LIKE ?
        OR s.contact_name LIKE ?
        OR s.email LIKE ?
        OR s.phone LIKE ?
      )
    `)

    params.push(
      pattern,
      pattern,
      pattern,
      pattern
    )
  }

  if (status !== 'all') {
    conditions.push('s.is_active = ?')

    params.push(
      status === 'active' ? 1 : 0
    )
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : ''

  const [rows] = await pool.execute(
    `
      ${baseSelect}
      ${whereClause}
      ORDER BY s.id DESC
      LIMIT ? OFFSET ?
    `,
    [...params, limit, offset]
  )

  const [countRows] = await pool.execute(
    `
      SELECT COUNT(*) AS total
      FROM suppliers s
      ${whereClause}
    `,
    params
  )

  return {
    suppliers: rows.map(normalizeSupplier),
    total: Number(countRows[0].total)
  }
}

export const findById = async (
  id,
  db = pool
) => {
  const [rows] = await db.execute(
    `
      ${baseSelect}
      WHERE s.id = ?
      LIMIT 1
    `,
    [id]
  )

  return normalizeSupplier(rows[0])
}

export const findOptions = async () => {
  const [rows] = await pool.execute(`
    SELECT
      id,
      name,
      is_active AS isActive
    FROM suppliers
    ORDER BY name ASC, id ASC
  `)

  return rows.map((row) => ({
    ...row,
    isActive: Boolean(row.isActive)
  }))
}

export const getSummary = async () => {
  const [rows] = await pool.execute(`
    SELECT
      COUNT(*) AS total,
      COALESCE(SUM(is_active = 1), 0) AS active,
      COALESCE(SUM(is_active = 0), 0) AS inactive
    FROM suppliers
  `)

  return {
    total: Number(rows[0].total),
    active: Number(rows[0].active),
    inactive: Number(rows[0].inactive)
  }
}

export const create = async (data) => {
  const {
    name,
    contactName,
    email,
    phone,
    address
  } = data

  const [result] = await pool.execute(
    `
      INSERT INTO suppliers (
        name,
        contact_name,
        email,
        phone,
        address
      )
      VALUES (?, ?, ?, ?, ?)
    `,
    [
      name,
      contactName,
      email,
      phone,
      address
    ]
  )

  return result.insertId
}

export const update = async (id, data) => {
  const {
    name,
    contactName,
    email,
    phone,
    address
  } = data

  await pool.execute(
    `
      UPDATE suppliers
      SET
        name = ?,
        contact_name = ?,
        email = ?,
        phone = ?,
        address = ?
      WHERE id = ?
    `,
    [
      name,
      contactName,
      email,
      phone,
      address,
      id
    ]
  )
}

export const updateStatus = async (
  id,
  isActive
) => {
  await pool.execute(
    `
      UPDATE suppliers
      SET is_active = ?
      WHERE id = ?
    `,
    [isActive ? 1 : 0, id]
  )
}
