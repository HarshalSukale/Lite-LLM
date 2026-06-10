import { useState, useEffect } from 'react'

/**
 * useLocalStorage — syncs React state with localStorage.
 *
 * Handles JSON serialization/deserialization automatically.
 * Falls back to defaultValue if the key doesn't exist or parsing fails.
 */
export function useLocalStorage(key, defaultValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored !== null ? JSON.parse(stored) : defaultValue
    } catch {
      return defaultValue
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      console.error(`Failed to save "${key}" to localStorage`)
    }
  }, [key, value])

  return [value, setValue]
}
