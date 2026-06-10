import { useState, useCallback } from 'react'

/**
 * useCopyToClipboard — copies text and shows a temporary "copied" state.
 */
export function useCopyToClipboard(duration = 2000) {
  const [copied, setCopied] = useState(false)

  const copy = useCallback(async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), duration)
      return true
    } catch {
      console.error('Failed to copy to clipboard')
      return false
    }
  }, [duration])

  return { copy, copied }
}
