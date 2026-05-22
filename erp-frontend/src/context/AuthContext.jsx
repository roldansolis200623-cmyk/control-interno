import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('erp_token') || null)
  const [user,  setUser]  = useState(() => {
    try {
      const raw = localStorage.getItem('erp_user')
      return raw && raw !== 'undefined' ? JSON.parse(raw) : null
    } catch { return null }
  })

  const login = (tokenValue, userData) => {
    localStorage.setItem('erp_token', tokenValue)
    localStorage.setItem('erp_user',  JSON.stringify(userData))
    setToken(tokenValue)
    setUser(userData)
  }

  const logout = () => {
    localStorage.removeItem('erp_token')
    localStorage.removeItem('erp_user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout, isAuth: !!token }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)