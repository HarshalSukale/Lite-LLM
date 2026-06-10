/**
 * Formatters — pure utility functions for display formatting.
 */

/**
 * Format a date string into relative time (e.g., "2 min ago", "1 hour ago").
 */
export function formatRelativeTime(dateString) {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now - date
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHr = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHr / 24)

  if (diffSec < 10) return 'just now'
  if (diffSec < 60) return `${diffSec}s ago`
  if (diffMin < 60) return `${diffMin} min ago`
  if (diffHr < 24) return `${diffHr}h ago`
  if (diffDay < 7) return `${diffDay}d ago`
  return date.toLocaleDateString()
}

/**
 * Format token count (e.g., 1200 → "1.2K tokens").
 */
export function formatTokenCount(count) {
  if (count == null || count === 0) return '0 tokens'
  if (count < 1000) return `${count} tokens`
  return `${(count / 1000).toFixed(1)}K tokens`
}

/**
 * Format cost in USD (e.g., 0.00234 → "$0.0023").
 */
export function formatCost(usd) {
  if (usd == null || usd === 0) return '$0.00'
  if (usd < 0.01) return `$${usd.toFixed(4)}`
  return `$${usd.toFixed(2)}`
}

/**
 * Format latency in seconds (e.g., 1.234 → "1.2s").
 */
export function formatLatency(seconds) {
  if (seconds == null || seconds === 0) return '0s'
  if (seconds < 1) return `${(seconds * 1000).toFixed(0)}ms`
  return `${seconds.toFixed(1)}s`
}

/**
 * Truncate text to maxLength with ellipsis.
 */
export function truncateText(text, maxLength = 40) {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '…'
}
