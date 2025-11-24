import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

type AuthContextType = {
  isAuthenticated: boolean
  isLoading: boolean
  login: (username: string, password: string, onSuccess: () => void, onError: (msg: string) => void) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('AuthContext not found')
  return ctx
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setAuth] = useState<boolean>(() => {
    return localStorage.getItem('isAuthenticated') === '1'
  })
  const [isLoading, setLoading] = useState(false)

  useEffect(() => {
    localStorage.setItem('isAuthenticated', isAuthenticated ? '1' : '0')
  }, [isAuthenticated])

  const login = (username: string, password: string, onSuccess: () => void, onError: (msg: string) => void) => {
    // Демонстрационная проверка на фронтенде — так делать нельзя в проде
    if (username === 'forteai' && password === '1234') {
      setAuth(true)
      setLoading(true)
      try { localStorage.setItem('showOnboarding', '1'); localStorage.setItem('onboardingDismissed', '0') } catch {}
      setTimeout(() => {
        setLoading(false)
        onSuccess()
      }, 1800)
    } else {
      onError('Неверный логин или пароль')
    }
  }

  const logout = () => {
    setAuth(false)
  }

  const value = useMemo(() => ({ isAuthenticated, isLoading, login, logout }), [isAuthenticated, isLoading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}