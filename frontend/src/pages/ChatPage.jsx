import React, { useCallback } from 'react'
import Sidebar from '../components/layout/Sidebar'
import Navbar from '../components/layout/Navbar'
import ChatBox from '../components/chat/ChatBox'
import ChatInput from '../components/chat/ChatInput'
import { useChat } from '../context/ChatContext'

/**
 * ChatPage — main application layout: Sidebar | Navbar + ChatBox + ChatInput
 *
 * This is the primary interface users interact with after authentication.
 */
export default function ChatPage() {
  const { sendMessage, createSession, activeSessionId } = useChat()

  const handleSuggestionClick = useCallback(async (text) => {
    // If no active session, create one first, then send
    if (!activeSessionId) {
      const session = await createSession()
      if (session) {
        // Small delay to allow state to propagate
        setTimeout(() => sendMessage(text), 100)
      }
    } else {
      sendMessage(text)
    }
  }, [activeSessionId, createSession, sendMessage])

  return (
    <div className="flex h-screen w-full bg-slate-950 text-slate-100 font-sans">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Navbar */}
        <Navbar />

        {/* Chat Area */}
        <ChatBox onSuggestionClick={handleSuggestionClick} />

        {/* Input Area */}
        <ChatInput />
      </main>
    </div>
  )
}
