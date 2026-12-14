
import pool from '../config/database.js'

const warehouseFields = `
  w.id,
  w.name,
  w.location,
  w.description,
  w.is_active AS isActive,
  w.created_at AS createdAt,
  w.updated_at AS updatedAt,

  (
    SELECT COUNT(*)
    FROM inventory i
    WHERE i.warehouse_id = w.id
  ) AS productCount,

  (
    SELECT COALESCE(SUM(i.quantity), 0)
    FROM inventory i
    WHERE i.warehouse_id = w.id
  ) AS totalUnits
`

export const findAll = async ({
  search = '',
  status = 'all',
  limit = 10,
  offset = 0
}) => {
  const conditions = []
  const params = []

  if (search) {
    conditions.push(`
      (
        w.name LIKE ?
        OR w.location LIKE ?
        OR w.description LIKE ?
      )
    `)

    const pattern = `%${search}%`

    params.push(pattern, pattern, pattern)
  }

  if (status !== 'all') {
    conditions.push('w.is_active = ?')

    params.push(status === 'active' ? 1 : 0)
  }

  const where = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : ''

  const [rows] = await pool.execute(
    `
      SELECT ${warehouseFields}
      FROM warehouses w
      ${where}
      ORDER BY w.name ASC, w.id ASC
      LIMIT ? OFFSET ?
    `,
    [...params, limit, offset]
  )

  const [countRows] = await pool.execute(
    `
      SELECT COUNT(*) AS total
      FROM warehouses w
      ${where}
    `,
    params
  )

  return {
    warehouses: rows,
    total: Number(countRows[0].total)
  }
}

export const findById = async (
  id,
  connection = pool
) => {
  const [rows] = await connection.execute(
    `
      SELECT ${warehouseFields}
      FROM warehouses w
      WHERE w.id = ?
      LIMIT 1
    `,
    [id]
  )

  return rows[0] || null
}

export const findOptions = async () => {
  const [rows] = await pool.execute(`
    SELECT
      id,
      name,
      location
    FROM warehouses
    WHERE is_active = 1
    ORDER BY name ASC, id ASC
  `)

  return rows
}

export const create = async ({
  name,
  location,
  description
}) => {
  const [result] = await pool.execute(
    `
      INSERT INTO warehouses (
        name,
        location,
        description
      )
      VALUES (?, ?, ?)
    `,
    [name, location, description]
  )

  return findById(result.insertId)
}

export const update = async (
  id,
  { name, location, description }
) => {
  await pool.execute(
    `
      UPDATE warehouses
      SET
        name = ?,
        location = ?,
        description = ?
      WHERE id = ?
    `,
    [name, location, description, id]
  )

  return findById(id)
}

export const findByIdForUpdate = async (
  id,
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
    [id]
  )

  return rows[0] || null
}

export const getStockUnits = async (
  id,
  connection = pool
) => {
  const [rows] = await connection.execute(
    `
      SELECT COALESCE(SUM(quantity), 0) AS totalUnits
      FROM inventory
      WHERE warehouse_id = ?
    `,
    [id]
  )

  return Number(rows[0].totalUnits)
}

export const updateStatus = async (
  id,
  isActive,
  connection
) => {
  await connection.execute(
    `
      UPDATE warehouses
      SET is_active = ?
      WHERE id = ?
    `,
    [isActive ? 1 : 0, id]
  )

  return findById(id, connection)
}

export const getSummary = async () => {
  const [rows] = await pool.execute(`
    SELECT
      COUNT(*) AS total,

      COALESCE(
        SUM(w.is_active = 1),
        0
      ) AS active,

      COALESCE(
        SUM(w.is_active = 0),
        0
      ) AS inactive,

      (
        SELECT COALESCE(SUM(i.quantity), 0)
        FROM inventory i
      ) AS totalUnits

    FROM warehouses w
  `)

  return {
    total: Number(rows[0].total),
    active: Number(rows[0].active),
    inactive: Number(rows[0].inactive),
    totalUnits: Number(rows[0].totalUnits)
  }
}
