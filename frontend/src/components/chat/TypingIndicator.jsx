import React from 'react'

/**
 * TypingIndicator — three animated bouncing dots with provider label.
 */
export default function TypingIndicator({ providerName = 'AI' }) {
  return (
    <div className="flex items-start gap-3 px-4 py-3 animate-fade-in">
      {/* Avatar */}
      <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-slate-700 to-slate-800
                      border border-slate-600/50 flex items-center justify-center text-sm flex-shrink-0">
        🤖
      </div>

      {/* Bubble */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl rounded-tl-sm px-4 py-3">
        <div className="flex items-center gap-1.5">
          <div className="flex gap-1">
            <span className="h-2 w-2 rounded-full bg-indigo-400 animate-bounce-dot" style={{ animationDelay: '0ms' }} />
            <span className="h-2 w-2 rounded-full bg-indigo-400 animate-bounce-dot" style={{ animationDelay: '150ms' }} />
            <span className="h-2 w-2 rounded-full bg-indigo-400 animate-bounce-dot" style={{ animationDelay: '300ms' }} />
          </div>
          <span className="text-xs text-slate-500 ml-2">{providerName} is thinking…</span>
        </div>
      </div>
    </div>
  )
}
