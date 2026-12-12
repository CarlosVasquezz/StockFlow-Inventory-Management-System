
import pool from '../config/database.js'

export const findUserByEmail = async (email) => {
  const [rows] = await pool.execute(
    `SELECT
      u.id,
      u.full_name,
      u.email,
      u.password_hash,
      u.is_active,
      r.name AS role
    FROM users u
    INNER JOIN roles r ON u.role_id = r.id
    WHERE u.email = ?
    LIMIT 1`,
    [email]
  )

  return rows[0] || null
}

export const findUserById = async (id) => {
  const [rows] = await pool.execute(
    `SELECT
      u.id,
      u.full_name,
      u.email,
      u.is_active,
      u.created_at,
      r.name AS role
    FROM users u
    INNER JOIN roles r ON u.role_id = r.id
    WHERE u.id = ?
    LIMIT 1`,
    [id]
  )

  return rows[0] || null
}

export const findRoleByName = async (name) => {
  const [rows] = await pool.execute(
    'SELECT id, name FROM roles WHERE name = ? LIMIT 1',
    [name]
  )

  return rows[0] || null
}

export const createUser = async ({
  fullName,
  email,
  passwordHash,
  roleId
}) => {
  const [result] = await pool.execute(
    `INSERT INTO users (
      full_name,
      email,
      password_hash,
      role_id
    ) VALUES (?, ?, ?, ?)`,
    [fullName, email, passwordHash, roleId]
  )

  return result.insertId
}
