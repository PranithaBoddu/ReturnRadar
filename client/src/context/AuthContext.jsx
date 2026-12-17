import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api, { apiMessage } from '../services/api'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const restore = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/auth/me')
      if (!data.user) throw new Error('Invalid API response')
      setUser(data.user)
    } catch (err) {
      if (err.response?.status === 401) setUser(null)
      else setError(apiMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const id = api.interceptors.response.use(undefined, err => {
      if (err.response?.status === 401) setUser(null)
      return Promise.reject(err)
    })
    // Skip the discarded mount in development StrictMode.
    const timer = setTimeout(restore, 0)
    return () => {
      clearTimeout(timer)
      api.interceptors.response.eject(id)
    }
  }, [restore])

  async function authenticate(path, fields) {
    const { data } = await api.post(path, fields)
    if (!data.user) throw new Error('Invalid API response')
    setUser(data.user)
  }

  async function logout() {
    const { data } = await api.post('/auth/logout')
    if (!data.success) throw new Error('Invalid API response')
    setUser(null)
  }

  const value = {
    user, loading, error, restore, logout,
    login: fields => authenticate('/auth/login', fields),
    register: fields => authenticate('/auth/register', fields),
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
