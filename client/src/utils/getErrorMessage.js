export const getErrorMessage = (
  error,
  fallback = 'Something went wrong. Please try again.'
) => {
  const message = error.response?.data?.message

  if (
    typeof message === 'string' &&
    message.trim()
  ) {
    return message
  }

  if (error.code === 'ECONNABORTED') {
    return 'The request timed out. Please try again.'
  }

  if (error.code === 'ERR_NETWORK') {
    return 'Unable to connect to the server.'
  }

  return fallback
}