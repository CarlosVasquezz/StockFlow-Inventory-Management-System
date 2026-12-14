import pool from '../config/database.js'

export const withTransaction = async (callback) => {
  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()

    const result = await callback(connection)

    await connection.commit()

    return result
  } catch (error) {
    try {
      await connection.rollback()
    } catch (rollbackError) {
      console.error(
        'Transaction rollback failed:',
        rollbackError.message
      )
    }

    throw error
  } finally {
    connection.release()
  }
}