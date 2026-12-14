
import pool from '../config/database.js'

const categoryFields = `
  c.id,
  c.name,
  c.description,
  c.is_active AS isActive,
  c.created_at AS createdAt,
  c.updated_at AS updatedAt,
  (
    SELECT COUNT(*)
    FROM products p
    WHERE p.category_id = c.id
  ) AS productCount
`

export const findAll = async ({
  search,
  status,
  limit,
  offset
}) => {
  const conditions = []
  const params = []

  if (search) {
    conditions.push(`
      (
        c.name LIKE ?
        OR c.description LIKE ?
      )
    `)

    params.push(`%${search}%`, `%${search}%`)
  }

  if (status !== 'all') {
    conditions.push('c.is_active = ?')

    params.push(status === 'active' ? 1 : 0)
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : ''

  const [rows] = await pool.execute(
    `
      SELECT ${categoryFields}
      FROM categories c
      ${whereClause}
      ORDER BY c.name ASC, c.id ASC
      LIMIT ? OFFSET ?
    `,
    [...params, limit, offset]
  )

  const [countRows] = await pool.execute(
    `
      SELECT COUNT(*) AS total
      FROM categories c
      ${whereClause}
    `,
    params
  )

  return {
    categories: rows,
    total: Number(countRows[0].total)
  }
}

export const findById = async (id) => {
  const [rows] = await pool.execute(
    `
      SELECT ${categoryFields}
      FROM categories c
      WHERE c.id = ?
      LIMIT 1
    `,
    [id]
  )

  return rows[0] || null
}

export const create = async ({
  name,
  description
}) => {
  const [result] = await pool.execute(
    `
      INSERT INTO categories (
        name,
        description
      )
      VALUES (?, ?)
    `,
    [name, description]
  )

  return findById(result.insertId)
}

export const update = async (
  id,
  { name, description }
) => {
  await pool.execute(
    `
      UPDATE categories
      SET
        name = ?,
        description = ?
      WHERE id = ?
    `,
    [name, description, id]
  )

  return findById(id)
}

export const updateStatus = async (
  id,
  isActive
) => {
  await pool.execute(
    `
      UPDATE categories
      SET is_active = ?
      WHERE id = ?
    `,
    [isActive ? 1 : 0, id]
  )

  return findById(id)
}

export const getSummary = async () => {
  const [rows] = await pool.execute(`
    SELECT
      COUNT(*) AS total,
      COALESCE(SUM(is_active = 1), 0) AS active,
      COALESCE(SUM(is_active = 0), 0) AS inactive
    FROM categories
  `)

  return {
    total: Number(rows[0].total),
    active: Number(rows[0].active),
    inactive: Number(rows[0].inactive)
  }
}

export const findOptions = async () => {
  const [rows] = await pool.execute(`
    SELECT
      id,
      name,
      is_active AS isActive
    FROM categories
    ORDER BY name ASC
  `)

  return rows.map((category) => ({
    ...category,
    isActive: Boolean(category.isActive)
  }))
}
