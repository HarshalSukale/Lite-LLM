import React from 'react'
import MessageBubble from './MessageBubble'
import TypingIndicator from './TypingIndicator'
import EmptyState from '../common/EmptyState'
import ErrorBanner from '../common/ErrorBanner'
import { useChat } from '../../context/ChatContext'
import { useProviders } from '../../context/ProviderContext'
import { useAutoScroll } from '../../hooks/useAutoScroll'
import { PROVIDER_META } from '../providers/ProviderBadge'

/**
 * ChatBox — the main scrollable message area.
 *
 * Renders messages, typing indicator, empty state, and error banner.
 * Auto-scrolls to bottom on new messages.
 */
export default function ChatBox({ onSuggestionClick }) {
  const { messages, isTyping, error, clearError, activeSessionId } = useChat()
  const { selectedProvider } = useProviders()

  const scrollRef = useAutoScroll([messages, isTyping])

  const providerName = PROVIDER_META[selectedProvider]?.name || selectedProvider

  // No active session
  if (!activeSessionId) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <EmptyState onSuggestionClick={onSuggestionClick} />
      </div>
    )
  }

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto">
      {/* Error Banner */}
      <ErrorBanner message={error} onDismiss={clearError} />

      {/* Messages or Empty State */}
      {messages.length === 0 && !isTyping ? (
        <EmptyState onSuggestionClick={onSuggestionClick} />
      ) : (
        <div className="py-4 space-y-1">
          {messages.map((msg, i) => (
            <MessageBubble key={msg.id || i} message={msg} />
          ))}
          {isTyping && <TypingIndicator providerName={providerName} />}
        </div>
      )}
    </div>
  )
}
