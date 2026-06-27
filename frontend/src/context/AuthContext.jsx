import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedToken = localStorage.getItem('turbolink_token')
    const storedUser  = localStorage.getItem('turbolink_user')
    if (storedToken && storedUser) {
      try {
        const parsed = JSON.parse(storedUser)
        parsed.id = parseInt(parsed.id)
        setToken(storedToken)
        setUser(parsed)
      } catch (_) {
        localStorage.removeItem('turbolink_token')
        localStorage.removeItem('turbolink_user')
      }
    }
    setLoading(false)
  }, [])

  const login = (data) => {
    const userData = {
      id:    parseInt(data.userId),
      name:  data.name,
      email: data.email,
      role:  data.role
    }
    setToken(data.token)
    setUser(userData)
    localStorage.setItem('turbolink_token', data.token)
    localStorage.setItem('turbolink_user', JSON.stringify(userData))
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    localStorage.removeItem('turbolink_token')
    localStorage.removeItem('turbolink_user')
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)