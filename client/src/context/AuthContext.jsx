import {
  createContext,
  useState,
  useEffect
} from 'react'

import * as authService from '../services/auth.service'
import { setAccessToken } from '../services/api'

export const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)

  const login = async (credentials) => {
    const data = await authService.login(credentials)

    setAccessToken(data.token)
    setUser(data.user)

    return data.user
  }

  const logout = () => {
    setAccessToken(null)
    setUser(null)
  }

  useEffect(() => {
    const handleUnauthorized = () => {
      logout()
    }

    window.addEventListener(
      'auth:unauthorized',
      handleUnauthorized
    )

    return () => {
      window.removeEventListener(
        'auth:unauthorized',
        handleUnauthorized
      )
    }
  }, [])

  const value = {
    user,
    login,
    logout,
    isAuthenticated: Boolean(user)
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}