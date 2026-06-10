import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { chatService } from '../services/chatService'
import { useAuth } from './AuthContext'
import { useProviders } from './ProviderContext'

/**
 * ChatContext — manages chat sessions, messages, and the active conversation.
 *
 * State flow for sending a message:
 *   1. Optimistic: add user message to local state immediately
 *   2. Set isTyping = true (shows typing indicator)
 *   3. Call backend POST /sessions/{id}/prompt
 *   4. On success: parse response, add assistant message, isTyping = false
 *   5. On error: set error state, isTyping = false
 */

const ChatContext = createContext(null)

export function ChatProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const { selectedProvider, selectedModel } = useProviders()

  const [sessions, setSessions] = useState([])
  const [activeSessionId, setActiveSessionId] = useState(null)
  const [messages, setMessages] = useState([])
  const [isTyping, setIsTyping] = useState(false)
  const [error, setError] = useState(null)
  const [loadingSessions, setLoadingSessions] = useState(false)

  // ── Load all sessions on auth ────────────────────────────
  const loadSessions = useCallback(async () => {
    if (!isAuthenticated) return
    setLoadingSessions(true)
    try {
      const res = await chatService.listSessions()
      // Backend returns list directly from response_model
      const sessionList = Array.isArray(res) ? res : (res.data || res)
      setSessions(Array.isArray(sessionList) ? sessionList : [])
    } catch (err) {
      console.error('Failed to load sessions:', err)
    } finally {
      setLoadingSessions(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (isAuthenticated) {
      loadSessions()
    } else {
      setSessions([])
      setActiveSessionId(null)
      setMessages([])
    }
  }, [isAuthenticated, loadSessions])

  // ── Select a session and load its messages ───────────────
  const selectSession = useCallback(async (sessionId) => {
    setActiveSessionId(sessionId)
    setError(null)
    try {
      const res = await chatService.getSession(sessionId)
      // response_model returns session with messages array
      const sessionData = res.data || res
      setMessages(sessionData.messages || [])
    } catch (err) {
      console.error('Failed to load session:', err)
      setMessages([])
    }
  }, [])

  // ── Create a new session ────────────────────────────────
  const createSession = useCallback(async () => {
    try {
      const session = await chatService.createSession()
      const newSession = session.data || session
      setSessions(prev => [newSession, ...prev])
      setActiveSessionId(newSession.id)
      setMessages([])
      setError(null)
      return newSession
    } catch (err) {
      console.error('Failed to create session:', err)
      return null
    }
  }, [])

  // ── Send a message within the active session ─────────────
  const sendMessage = useCallback(async (messageText) => {
    if (!activeSessionId || !messageText.trim()) return

    setError(null)

    // Optimistic: add user message immediately
    const optimisticUserMsg = {
      id: Date.now(),
      role: 'user',
      content: messageText,
      created_at: new Date().toISOString(),
      provider: null,
      model: null,
      prompt_tokens: 0,
      completion_tokens: 0,
      total_tokens: 0,
      cost: 0,
      latency: 0,
    }
    setMessages(prev => [...prev, optimisticUserMsg])
    setIsTyping(true)

    try {
      const res = await chatService.sendPrompt(activeSessionId, {
        provider: selectedProvider,
        model: selectedModel,
        message: messageText,
      })

      // The response envelope: { status, data: { provider, model, response, ... }, message }
      const llmData = res.data || res

      const assistantMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        content: llmData.response || llmData.content || '',
        created_at: new Date().toISOString(),
        provider: llmData.provider,
        model: llmData.model,
        prompt_tokens: llmData.tokens_used?.prompt || 0,
        completion_tokens: llmData.tokens_used?.completion || 0,
        total_tokens: llmData.tokens_used?.total || 0,
        cost: llmData.cost_usd || 0,
        latency: llmData.latency_seconds || 0,
        fallback: llmData.fallback || null,
      }

      setMessages(prev => [...prev, assistantMsg])

      // Auto-rename session if it's the first message
      if (messages.length === 0) {
        const title = messageText.slice(0, 50) + (messageText.length > 50 ? '…' : '')
        try {
          await chatService.renameSession(activeSessionId, title)
          setSessions(prev =>
            prev.map(s => s.id === activeSessionId ? { ...s, title } : s)
          )
        } catch {
          // Non-critical, ignore
        }
      }

      // Update session's updated_at in sidebar
      setSessions(prev =>
        prev.map(s =>
          s.id === activeSessionId
            ? { ...s, updated_at: new Date().toISOString() }
            : s
        )
      )
    } catch (err) {
      const errMsg =
        err.response?.data?.detail ||
        err.response?.data?.error?.message ||
        'Failed to get a response. Please try again.'
      setError(errMsg)
    } finally {
      setIsTyping(false)
    }
  }, [activeSessionId, selectedProvider, selectedModel, messages.length])

  // ── Delete a session ────────────────────────────────────
  const deleteSession = useCallback(async (sessionId) => {
    try {
      await chatService.deleteSession(sessionId)
      setSessions(prev => prev.filter(s => s.id !== sessionId))
      if (activeSessionId === sessionId) {
        setActiveSessionId(null)
        setMessages([])
      }
    } catch (err) {
      console.error('Failed to delete session:', err)
    }
  }, [activeSessionId])

  // ── Rename a session ────────────────────────────────────
  const renameSession = useCallback(async (sessionId, title) => {
    try {
      await chatService.renameSession(sessionId, title)
      setSessions(prev =>
        prev.map(s => s.id === sessionId ? { ...s, title } : s)
      )
    } catch (err) {
      console.error('Failed to rename session:', err)
    }
  }, [])

  const clearError = useCallback(() => setError(null), [])

  return (
    <ChatContext.Provider
      value={{
        sessions,
        activeSessionId,
        messages,
        isTyping,
        error,
        loadingSessions,
        loadSessions,
        selectSession,
        createSession,
        sendMessage,
        deleteSession,
        renameSession,
        clearError,
      }}
    >
      {children}
    </ChatContext.Provider>
  )
}

export function useChat() {
  const context = useContext(ChatContext)
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider')
  }
  return context
}
