import React, { createContext, useContext } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // Mocked user
  const user = { id: 1, email: 'user@local.dev', full_name: 'Local User' }
  const token = 'dummy-token'
  
  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: true,
        loading: false,
        error: null,
        login: async () => ({ success: true }),
        register: async () => ({ success: true }),
        logout: () => {},
        clearError: () => {},
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
