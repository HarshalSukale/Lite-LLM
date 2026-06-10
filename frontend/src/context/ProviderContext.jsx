import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { providerService } from '../services/providerService'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { useAuth } from './AuthContext'

/**
 * ProviderContext — manages the provider catalog and selected provider/model.
 *
 * Fetches the provider catalog from the backend on mount (when authenticated).
 * Persists the user's last-used provider/model in localStorage.
 */

const ProviderContext = createContext(null)

export function ProviderProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedProvider, setSelectedProvider] = useLocalStorage('selected_provider', 'openai')
  const [selectedModel, setSelectedModel] = useLocalStorage('selected_model', 'gpt-4o')

  const loadProviders = useCallback(async () => {
    if (!isAuthenticated) return
    setLoading(true)
    try {
      const res = await providerService.getProviders()
      setProviders(res.data || [])
    } catch (err) {
      console.error('Failed to load providers:', err)
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated])

  // Fetch providers when user authenticates
  useEffect(() => {
    if (isAuthenticated) {
      loadProviders()
    }
  }, [isAuthenticated, loadProviders])

  const setProvider = useCallback((providerId) => {
    setSelectedProvider(providerId)
    // Auto-select the first model of the new provider
    const provider = providers.find(p => p.id === providerId)
    if (provider?.models?.length > 0) {
      setSelectedModel(provider.models[0].id)
    }
  }, [providers, setSelectedProvider, setSelectedModel])

  const setModel = useCallback((modelId) => {
    setSelectedModel(modelId)
  }, [setSelectedModel])

  // Get the currently selected provider's full metadata
  const currentProvider = providers.find(p => p.id === selectedProvider) || null
  const currentModels = currentProvider?.models || []
  const isConfigured = currentProvider?.is_configured ?? false

  return (
    <ProviderContext.Provider
      value={{
        providers,
        loading,
        selectedProvider,
        selectedModel,
        currentProvider,
        currentModels,
        isConfigured,
        setProvider,
        setModel,
        loadProviders,
      }}
    >
      {children}
    </ProviderContext.Provider>
  )
}

export function useProviders() {
  const context = useContext(ProviderContext)
  if (!context) {
    throw new Error('useProviders must be used within a ProviderProvider')
  }
  return context
}
