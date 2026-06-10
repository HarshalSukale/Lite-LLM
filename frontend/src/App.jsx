import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ProviderProvider } from './context/ProviderContext'
import { ChatProvider } from './context/ChatContext'
import ChatPage from './pages/ChatPage'

function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <ProviderProvider>
            <ChatProvider>
              <ChatPage />
            </ChatProvider>
          </ProviderProvider>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
