import AppError from '../utils/AppError.js'

export const notFound = (req, res, next) => {
  next(new AppError('Route not found', 404))
}

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err)
  }

  const statusCode =
    err instanceof AppError
      ? err.statusCode
      : err.status === 400
        ? 400
        : 500

  if (statusCode >= 500) {
    console.error(err)
  }

  res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500
        ? 'Internal server error'
        : err.message
  })
}