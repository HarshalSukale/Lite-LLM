import React, { useState } from 'react'
import {
  Plus,
  MessageSquare,
  Trash2,
  Pencil,
  Check,
  X,
  Layers,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useChat } from '../../context/ChatContext'
import { truncateText, formatRelativeTime } from '../../utils/formatters'

/**
 * Sidebar — chat history panel with session list, new chat button, and collapse toggle.
 */
export default function Sidebar() {
  const {
    sessions,
    activeSessionId,
    selectSession,
    createSession,
    deleteSession,
    renameSession,
  } = useChat()

  const [collapsed, setCollapsed] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  const handleStartEdit = (session) => {
    setEditingId(session.id)
    setEditTitle(session.title || 'New Chat')
  }

  const handleSaveEdit = async () => {
    if (editingId && editTitle.trim()) {
      await renameSession(editingId, editTitle.trim())
    }
    setEditingId(null)
    setEditTitle('')
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditTitle('')
  }

  const handleDelete = async (sessionId) => {
    await deleteSession(sessionId)
    setDeletingId(null)
  }

  return (
    <aside
      className={`${
        collapsed ? 'w-16' : 'w-72'
      } border-r border-slate-800 bg-slate-900/60 backdrop-blur-md flex flex-col transition-all duration-300 flex-shrink-0`}
    >
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-800 flex items-center gap-3">
        <div className="bg-indigo-600 p-2 rounded-lg text-white flex-shrink-0">
          <Layers className="h-5 w-5" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <h2 className="font-bold text-sm tracking-wide uppercase text-indigo-400">
              Multi-LLM
            </h2>
            <p className="text-[10px] text-slate-500">Gateway Platform</p>
          </div>
        )}
      </div>

      {/* New Chat Button */}
      <div className="p-3">
        <button
          id="new-chat-btn"
          onClick={createSession}
          className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl
                     border border-dashed border-slate-700 hover:border-indigo-500/40
                     text-sm text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/5
                     transition-all duration-200 ${collapsed ? 'px-0' : ''}`}
        >
          <Plus className="h-4 w-4" />
          {!collapsed && <span>New Chat</span>}
        </button>
      </div>

      {/* Session List */}
      <nav className="flex-1 overflow-y-auto px-2 pb-2 space-y-0.5">
        {sessions.length === 0 && !collapsed && (
          <p className="text-xs text-slate-600 text-center py-8 px-4">
            No conversations yet. Start a new chat to begin.
          </p>
        )}

        {sessions.map((session) => {
          const isActive = session.id === activeSessionId
          const isEditing = editingId === session.id
          const isDeleting = deletingId === session.id

          return (
            <div
              key={session.id}
              className={`group relative rounded-lg transition-all duration-150 ${
                isActive
                  ? 'bg-indigo-500/10 border border-indigo-500/20'
                  : 'border border-transparent hover:bg-slate-800/40'
              }`}
            >
              {/* Delete Confirmation Overlay */}
              {isDeleting && (
                <div className="absolute inset-0 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center justify-center gap-2 z-10 backdrop-blur-sm">
                  <span className="text-xs text-red-400">Delete?</span>
                  <button
                    onClick={() => handleDelete(session.id)}
                    className="p-1 rounded bg-red-500/20 text-red-400 hover:bg-red-500/30"
                  >
                    <Check className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => setDeletingId(null)}
                    className="p-1 rounded bg-slate-700/50 text-slate-400 hover:bg-slate-700"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}

              <button
                onClick={() => !isEditing && selectSession(session.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-left ${collapsed ? 'justify-center' : ''}`}
              >
                <MessageSquare
                  className={`h-4 w-4 flex-shrink-0 ${
                    isActive ? 'text-indigo-400' : 'text-slate-600'
                  }`}
                />

                {!collapsed && (
                  <div className="flex-1 min-w-0">
                    {isEditing ? (
                      <div className="flex items-center gap-1">
                        <input
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveEdit()
                            if (e.key === 'Escape') handleCancelEdit()
                          }}
                          className="flex-1 bg-slate-800 text-sm text-slate-200 px-2 py-0.5 rounded outline-none
                                     border border-indigo-500/30 focus:border-indigo-500/60 min-w-0"
                          autoFocus
                          onClick={(e) => e.stopPropagation()}
                        />
                        <button
                          onClick={(e) => { e.stopPropagation(); handleSaveEdit() }}
                          className="p-0.5 text-emerald-400 hover:text-emerald-300"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleCancelEdit() }}
                          className="p-0.5 text-slate-500 hover:text-slate-300"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <p className={`text-sm truncate ${isActive ? 'text-slate-200' : 'text-slate-400'}`}>
                          {truncateText(session.title || 'New Chat', 28)}
                        </p>
                        <p className="text-[10px] text-slate-600 truncate">
                          {formatRelativeTime(session.updated_at || session.created_at)}
                        </p>
                      </>
                    )}
                  </div>
                )}
              </button>

              {/* Action Buttons (visible on hover) */}
              {!collapsed && !isEditing && !isDeleting && (
                <div className="absolute right-2 top-1/2 -translate-y-1/2 hidden group-hover:flex items-center gap-0.5">
                  <button
                    onClick={(e) => { e.stopPropagation(); handleStartEdit(session) }}
                    className="p-1 rounded text-slate-600 hover:text-slate-300 hover:bg-slate-700/60"
                    title="Rename"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); setDeletingId(session.id) }}
                    className="p-1 rounded text-slate-600 hover:text-red-400 hover:bg-red-500/10"
                    title="Delete"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </nav>

      {/* Collapse Toggle + Status */}
      <div className="border-t border-slate-800 p-3 flex items-center justify-between">
        <div className={`flex items-center gap-2 text-xs text-slate-500 ${collapsed ? 'hidden' : ''}`}>
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Gateway Active</span>
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-500 hover:text-slate-300 transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>
    </aside>
  )
}
