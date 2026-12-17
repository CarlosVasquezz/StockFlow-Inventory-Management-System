import pool from '../config/database.js'

export const findAll = async (db = pool) => {
  const [rows] = await db.execute(`
    SELECT
      id,
      name,
      description
    FROM roles
    ORDER BY id ASC
  `)

  return rows
}

export const findByName = async (
  name,
  db = pool
) => {
  const [rows] = await db.execute(`
    SELECT id, name, description
    FROM roles
    WHERE name = ?
    LIMIT 1
  `, [name])

  return rows[0] || null
}

export const lockAdminRole = async connection => {
  const [rows] = await connection.execute(`
    SELECT id
    FROM roles
    WHERE name = 'admin'
    FOR UPDATE
  `)

  return rows[0] || null
}