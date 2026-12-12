
import bcrypt from 'bcryptjs'
import pool from '../config/database.js'

import {
  findUserByEmail,
  findRoleByName,
  createUser
} from '../models/user.model.js'

const createAdmin = async () => {
  try {
    const fullName = process.env.ADMIN_NAME?.trim()
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
    const password = process.env.ADMIN_PASSWORD

    if (!fullName || !email || !password) {
      throw new Error('Admin credentials are missing')
    }

    if (
      fullName.length > 150 ||
      email.length > 150 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      throw new Error('Invalid admin information')
    }

    if (
      password.length < 12 ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {
      throw new Error('Password must contain at least 12 characters and no more than 72 bytes')
    }

    const existingUser = await findUserByEmail(email)

    if (existingUser) {
      throw new Error('User already exists')
    }

    const role = await findRoleByName('admin')

    if (!role) {
      throw new Error('Admin role not found')
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const userId = await createUser({
      fullName,
      email,
      passwordHash,
      roleId: role.id
    })

    console.log('Administrator created successfully')
    console.log(`User ID: ${userId}`)
    console.log(`Email: ${email}`)

  } catch (error) {
    console.error('Error creating administrator:', error.message)
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}

createAdmin()
