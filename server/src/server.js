
import app from './app.js'
import pool, {
  testConnection
} from './config/database.js'

const PORT = process.env.PORT || 3000

const startServer = async () => {
  try {
    await testConnection()

    app.listen(PORT, () => {
      console.log(
        `StockFlow API running on port ${PORT}`
      )
    })
  } catch (error) {
    console.error(
      'Failed to start server:',
      error.message
    )

    await pool.end()
    process.exit(1)
  }
}

startServer()
