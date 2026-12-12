
import { verifyToken } from '../utils/jwt.js'
import { findUserById } from '../models/user.model.js'
import AppError from '../utils/AppError.js'

export const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization

  if (!authHeader) {
    throw new AppError('Access token required', 401)
  }

  const match = authHeader.match(/^Bearer\s+(\S+)$/i)

  if (!match) {
    throw new AppError('Invalid authorization format', 401)
  }

  let decoded

  try {
    decoded = verifyToken(match[1])
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AppError('Access token expired', 401)
    }

    if (error.name === 'JsonWebTokenError') {
      throw new AppError('Invalid access token', 401)
    }

    throw error
  }

  const userId = Number(decoded.sub)

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new AppError('Invalid access token', 401)
  }

  const user = await findUserById(userId)

  if (!user || !user.is_active) {
    throw new AppError('User unavailable or inactive', 401)
  }

  req.user = user

  next()
}
