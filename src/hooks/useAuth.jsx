import { createContext, useContext, useState, useCallback } from 'react'
import * as financeService from '../services/financeService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => financeService.getCurrentUser())

  const login = useCallback(async (credentials) => {
    const session = await financeService.login(credentials)
    setUser(session)
    return session
  }, [])

  const signup = useCallback(async (details) => {
    const session = await financeService.signup(details)
    setUser(session)
    return session
  }, [])

  const logout = useCallback(() => {
    financeService.logout()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
