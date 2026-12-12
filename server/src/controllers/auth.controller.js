
import * as authService from '../services/auth.service.js'
import AppError from '../utils/AppError.js'

export const login = async (req, res) => {
  const { email, password } = req.body || {}

  if (
    typeof email !== 'string' ||
    typeof password !== 'string'
  ) {
    throw new AppError(
      'Email and password are required',
      400
    )
  }

  const normalizedEmail = email.trim().toLowerCase()

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  if (
    !emailRegex.test(normalizedEmail) ||
    normalizedEmail.length > 150
  ) {
    throw new AppError('Invalid email format', 400)
  }

  if (
    !password ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    throw new AppError('Invalid password', 400)
  }

  const data = await authService.login(
    normalizedEmail,
    password
  )

  res.set('Cache-Control', 'no-store')

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data
  })
}

export const getProfile = (req, res) => {
  res.set('Cache-Control', 'no-store')

  res.status(200).json({
    success: true,
    data: {
      id: req.user.id,
      fullName: req.user.full_name,
      email: req.user.email,
      role: req.user.role,
      createdAt: req.user.created_at
    }
  })
}
