/**
 * Chat Service — session CRUD and prompt submission.
 *
 * All session endpoints return the standard backend envelope:
 *   { status: "success", data: { ... }, message: "..." }
 */

import api from './api'

export const chatService = {
  async createSession() {
    const { data } = await api.post('/chat/sessions')
    return data
  },

  async listSessions() {
    const { data } = await api.get('/chat/sessions')
    return data
  },

  async getSession(sessionId) {
    const { data } = await api.get(`/chat/sessions/${sessionId}`)
    return data
  },

  async sendPrompt(sessionId, { provider, model, message, stream = false, temperature, maxTokens }) {
    const { data } = await api.post(`/chat/sessions/${sessionId}/prompt`, {
      provider,
      model,
      message,
      stream,
      temperature,
      max_tokens: maxTokens,
      use_fallback: true,
    })
    return data
  },

  async deleteSession(sessionId) {
    await api.delete(`/chat/sessions/${sessionId}`)
  },

  async renameSession(sessionId, title) {
    const { data } = await api.patch(`/chat/sessions/${sessionId}`, { title })
    return data
  },
}
