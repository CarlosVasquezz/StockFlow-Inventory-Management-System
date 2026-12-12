
import bcrypt from 'bcryptjs'

import { findUserByEmail } from '../models/user.model.js'
import { generateToken } from '../utils/jwt.js'
import AppError from '../utils/AppError.js'

const dummyHash = bcrypt.hashSync(
  'stockflow-invalid-user',
  12
)

export const login = async (email, password) => {
  const user = await findUserByEmail(email)

  const isPasswordValid = await bcrypt.compare(
    password,
    user?.password_hash || dummyHash
  )

  if (!user || !isPasswordValid || !user.is_active) {
    throw new AppError('Invalid credentials', 401)
  }

  const token = generateToken(user.id)

  return {
    token,
    user: {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      role: user.role
    }
  }
}
