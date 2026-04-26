import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import api from '../lib/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('parking_token'))
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('parking_user')
    return storedUser ? JSON.parse(storedUser) : null
  })
  const [loading, setLoading] = useState(Boolean(token))

  const persistAuth = useCallback((payload) => {
    localStorage.setItem('parking_token', payload.token)
    localStorage.setItem('parking_user', JSON.stringify(payload.user))
    setToken(payload.token)
    setUser(payload.user)
    return payload.user
  }, [])

  const login = useCallback(async (credentials) => {
    const { data } = await api.post('/auth/login', credentials)
    return persistAuth(data)
  }, [persistAuth])

  const register = useCallback(async (details) => {
    const { data } = await api.post('/auth/register', details)
    return persistAuth(data)
  }, [persistAuth])

  const logout = useCallback(() => {
    localStorage.removeItem('parking_token')
    localStorage.removeItem('parking_user')
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }

    let isMounted = true
    setLoading(true)

    api
      .get('/auth/me')
      .then(({ data }) => {
        if (isMounted) {
          localStorage.setItem('parking_user', JSON.stringify(data.user))
          setUser(data.user)
        }
      })
      .catch(() => {
        if (isMounted) {
          logout()
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [logout, token])

  const value = useMemo(
    () => ({ token, user, loading, login, register, logout }),
    [token, user, loading, login, register, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
