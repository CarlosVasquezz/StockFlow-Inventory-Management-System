
import mysql from 'mysql2/promise'
import dotenv from 'dotenv'
import { fileURLToPath } from 'node:url'

dotenv.config({
  path: fileURLToPath(new URL('../.env', import.meta.url))
})

const isLocalDatabase = ['localhost', '127.0.0.1', '::1'].includes(
  (process.env.DB_HOST || '').toLowerCase()
)

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ...(isLocalDatabase
    ? { allowPublicKeyRetrieval: true }
    : { ssl: {} }),

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
})

export const testConnection = async () => {
  const connection = await pool.getConnection()

  try {
    await connection.ping()
    console.log('MySQL database connected successfully')
  } finally {
    connection.release()
  }
}

export default pool
