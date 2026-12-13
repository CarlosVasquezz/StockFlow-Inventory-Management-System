import axios from 'axios'

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    'http://localhost:3000/api',

  timeout: 10000,

  headers: {
    'Content-Type': 'application/json'
  }
})

let accessToken = null

export const setAccessToken = (token) => {
  accessToken = token
}

// Request interceptor
api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization =
      `Bearer ${accessToken}`
  }

  return config
})

// Response interceptor
api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (
      error.response?.status === 401 &&
      accessToken
    ) {
      setAccessToken(null)

      window.dispatchEvent(
        new Event('auth:unauthorized')
      )
    }

    return Promise.reject(error)
  }
)

export default api