import React, { useState, useRef, useEffect } from 'react'
import { Send, Loader2 } from 'lucide-react'
import { useChat } from '../../context/ChatContext'
import { useProviders } from '../../context/ProviderContext'
import { PROVIDER_META } from '../providers/ProviderBadge'

/**
 * ChatInput — message input area with auto-resize, enter-to-send, and provider indicator.
 */
export default function ChatInput() {
  const [input, setInput] = useState('')
  const textareaRef = useRef(null)
  const { sendMessage, isTyping, activeSessionId, createSession } = useChat()
  const { selectedProvider, selectedModel, isConfigured } = useProviders()

  const providerMeta = PROVIDER_META[selectedProvider] || { icon: '🤖', name: selectedProvider }
  const canSend = input.trim().length > 0 && !isTyping && isConfigured

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current
    if (ta) {
      ta.style.height = 'auto'
      ta.style.height = Math.min(ta.scrollHeight, 180) + 'px' // max ~6 lines
    }
  }, [input])

  const handleSend = async () => {
    if (!canSend) return
    const text = input.trim()
    setInput('')

    // Auto-create session if none active
    if (!activeSessionId) {
      const session = await createSession()
      if (!session) return
    }

    // Small delay to ensure session is set in context
    // (createSession updates state which triggers re-render)
    setTimeout(() => sendMessage(text), 50)
  }

  // If we just created a session and have pending text, send it
  const pendingRef = useRef(null)
  const handleSendWithSession = async () => {
    if (!canSend) return
    const text = input.trim()
    setInput('')

    if (!activeSessionId) {
      pendingRef.current = text
      await createSession()
    } else {
      sendMessage(text)
    }
  }

  // Watch for activeSessionId changes to send pending message
  useEffect(() => {
    if (activeSessionId && pendingRef.current) {
      const text = pendingRef.current
      pendingRef.current = null
      sendMessage(text)
    }
  }, [activeSessionId, sendMessage])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendWithSession()
    }
  }

  return (
    <div className="border-t border-slate-800 bg-slate-900/40 backdrop-blur-sm p-4">
      <div className="max-w-4xl mx-auto">
        <div className="relative flex items-end gap-3 bg-slate-800/60 border border-slate-700/50 rounded-2xl px-4 py-3
                        focus-within:border-indigo-500/40 focus-within:ring-1 focus-within:ring-indigo-500/20 transition-all duration-200">
          {/* Textarea */}
          <textarea
            ref={textareaRef}
            id="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isConfigured
                ? `Message ${providerMeta.name} (${selectedModel})…`
                : `${providerMeta.name} is not configured — add API key in backend/.env`
            }
            disabled={isTyping || !isConfigured}
            rows={1}
            className="flex-1 bg-transparent text-sm text-slate-200 placeholder-slate-500
                       resize-none outline-none min-h-[24px] max-h-[180px] leading-relaxed
                       disabled:opacity-50"
          />

          {/* Send Button */}
          <button
            id="send-btn"
            onClick={handleSendWithSession}
            disabled={!canSend}
            className="flex-shrink-0 h-9 w-9 rounded-xl bg-indigo-600 hover:bg-indigo-500
                       disabled:bg-slate-700 disabled:text-slate-500
                       text-white flex items-center justify-center
                       transition-all duration-200 disabled:cursor-not-allowed"
          >
            {isTyping ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Footer info */}
        <div className="flex items-center justify-between mt-2 px-2">
          <p className="text-[10px] text-slate-600">
            {providerMeta.icon} {providerMeta.name} · {selectedModel}
          </p>
          <p className="text-[10px] text-slate-700">
            Enter to send · Shift+Enter for newline
          </p>
        </div>
      </div>
    </div>
  )
}
