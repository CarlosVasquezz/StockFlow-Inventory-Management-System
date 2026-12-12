
import express from 'express'
import cors from 'cors'
import pool from './config/database.js'

const app = express()

app.use(cors({
  origin: process.env.CLIENT_URL ||
    'http://localhost:5173'
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1')

    res.status(200).json({
      success: true,
      message: 'StockFlow API is running',
      database: 'connected',
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Health check:', error.message)

    res.status(503).json({
      success: false,
      message: 'Database unavailable',
      database: 'disconnected'
    })
  }
})

export default app
