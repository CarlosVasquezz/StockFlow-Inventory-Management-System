
import pool from '../config/database.js'

// ======================================================
// AUTHENTICATION
// ======================================================

// Find user by email
export const findUserByEmail = async email => {
  const [rows] = await pool.execute(`
    SELECT
      u.id,
      u.full_name,
      u.email,
      u.password_hash,
      u.is_active,
      r.name AS role
    FROM users u
    INNER JOIN roles r ON r.id = u.role_id
    WHERE u.email = ?
    LIMIT 1
  `, [email])

  return rows[0] || null
}

// Find user by ID
export const findUserById = async id => {
  const [rows] = await pool.execute(`
    SELECT
      u.id,
      u.full_name,
      u.email,
      u.is_active,
      u.created_at,
      r.name AS role
    FROM users u
    INNER JOIN roles r ON r.id = u.role_id
    WHERE u.id = ?
    LIMIT 1
  `, [id])

  return rows[0] || null
}

// Find role by name
export const findRoleByName = async name => {
  const [rows] = await pool.execute(`
    SELECT
      id,
      name
    FROM roles
    WHERE name = ?
    LIMIT 1
  `, [name])

  return rows[0] || null
}

// Create user
export const createUser = async ({
  fullName,
  email,
  passwordHash,
  roleId
}) => {
  const [result] = await pool.execute(`
    INSERT INTO users (
      full_name,
      email,
      password_hash,
      role_id
    )
    VALUES (?, ?, ?, ?)
  `, [
    fullName,
    email,
    passwordHash,
    roleId
  ])

  return result.insertId
}

// ======================================================
// USERS MANAGEMENT
// ======================================================

// Public user fields
const publicUserFields = `
  u.id,
  u.role_id AS roleId,
  u.full_name AS fullName,
  u.email,
  r.name AS role,
  u.is_active AS isActive,
  u.created_at AS createdAt,
  u.updated_at AS updatedAt
`

// Normalize public user information
const normalizePublicUser = user => {
  if (!user) return null

  return {
    ...user,
    isActive: Boolean(user.isActive)
  }
}

// ======================================================
// GET ALL USERS
// ======================================================

export const findAllUsers = async ({
  search = '',
  role = 'all',
  status = 'all',
  limit = 10,
  offset = 0
}) => {
  const conditions = []
  const params = []

  // Search by name or email
  if (search) {
    const pattern = `%${search}%`

    conditions.push(`
      (
        u.full_name LIKE ?
        OR u.email LIKE ?
      )
    `)

    params.push(pattern, pattern)
  }

  // Filter by role
  if (role !== 'all') {
    conditions.push('r.name = ?')
    params.push(role)
  }

  // Filter by status
  if (status !== 'all') {
    conditions.push('u.is_active = ?')
    params.push(status === 'active' ? 1 : 0)
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : ''

  // Get paginated users
  const [rows] = await pool.execute(`
    SELECT ${publicUserFields}
    FROM users u
    INNER JOIN roles r ON r.id = u.role_id
    ${whereClause}
    ORDER BY u.created_at DESC, u.id DESC
    LIMIT ? OFFSET ?
  `, [...params, limit, offset])

  // Count filtered users
  const [countRows] = await pool.execute(`
    SELECT COUNT(*) AS total
    FROM users u
    INNER JOIN roles r ON r.id = u.role_id
    ${whereClause}
  `, params)

  return {
    users: rows.map(normalizePublicUser),
    total: Number(countRows[0].total)
  }
}

// ======================================================
// GET PUBLIC USER BY ID
// ======================================================

export const findPublicUserById = async (
  id,
  db = pool
) => {
  const [rows] = await db.execute(`
    SELECT ${publicUserFields}
    FROM users u
    INNER JOIN roles r ON r.id = u.role_id
    WHERE u.id = ?
    LIMIT 1
  `, [id])

  return normalizePublicUser(rows[0])
}

// ======================================================
// LOCK USER FOR UPDATE
// ======================================================

export const findUserForUpdate = async (
  id,
  connection
) => {
  const [rows] = await connection.execute(`
    SELECT
      id,
      role_id AS roleId,
      full_name AS fullName,
      email,
      is_active AS isActive
    FROM users
    WHERE id = ?
    FOR UPDATE
  `, [id])

  return normalizePublicUser(rows[0])
}

// ======================================================
// UPDATE USER
// ======================================================

export const updateUser = async (
  id,
  {
    fullName,
    email,
    roleId
  },
  db = pool
) => {
  await db.execute(`
    UPDATE users
    SET
      full_name = ?,
      email = ?,
      role_id = ?
    WHERE id = ?
  `, [
    fullName,
    email,
    roleId,
    id
  ])

  return findPublicUserById(id, db)
}

// ======================================================
// UPDATE USER STATUS
// ======================================================

export const updateUserStatus = async (
  id,
  isActive,
  db = pool
) => {
  await db.execute(`
    UPDATE users
    SET is_active = ?
    WHERE id = ?
  `, [
    isActive ? 1 : 0,
    id
  ])

  return findPublicUserById(id, db)
}

// ======================================================
// UPDATE USER PASSWORD
// ======================================================

export const updateUserPassword = async (
  id,
  passwordHash,
  db = pool
) => {
  const [result] = await db.execute(`
    UPDATE users
    SET password_hash = ?
    WHERE id = ?
  `, [
    passwordHash,
    id
  ])

  return result.affectedRows
}

// ======================================================
// COUNT ACTIVE ADMINISTRATORS
// ======================================================

export const countActiveAdmins = async (
  adminRoleId,
  connection
) => {
  const [rows] = await connection.execute(`
    SELECT id
    FROM users
    WHERE role_id = ?
      AND is_active = 1
    ORDER BY id
    FOR UPDATE
  `, [adminRoleId])

  return rows.length
}

// ======================================================
// GET USERS SUMMARY
// ======================================================

export const getUsersSummary = async () => {
  const [rows] = await pool.execute(`
    SELECT
      COUNT(*) AS total,

      COALESCE(
        SUM(u.is_active = 1),
        0
      ) AS active,

      COALESCE(
        SUM(u.is_active = 0),
        0
      ) AS inactive,

      COALESCE(
        SUM(r.name = 'admin' AND u.is_active = 1),
        0
      ) AS activeAdmins,

      COALESCE(
        SUM(r.name = 'admin'),
        0
      ) AS admins,

      COALESCE(
        SUM(r.name = 'manager'),
        0
      ) AS managers,

      COALESCE(
        SUM(r.name = 'operator'),
        0
      ) AS operators

    FROM users u
    INNER JOIN roles r ON r.id = u.role_id
  `)

  return Object.fromEntries(
    Object.entries(rows[0]).map(
      ([key, value]) => [key, Number(value)]
    )
  )
}
