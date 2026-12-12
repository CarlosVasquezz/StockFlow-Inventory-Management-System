
import jwt from 'jsonwebtoken'

const getSecret = () => {
  const secret = process.env.JWT_SECRET

  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET is missing or insecure')
  }

  return secret
}

export const generateToken = (userId) => {
  return jwt.sign({}, getSecret(), {
    subject: String(userId),
    algorithm: 'HS256',
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    issuer: 'stockflow-api',
    audience: 'stockflow-client'
  })
}

export const verifyToken = (token) => {
  return jwt.verify(token, getSecret(), {
    algorithms: ['HS256'],
    issuer: 'stockflow-api',
    audience: 'stockflow-client'
  })
}
