import React from 'react'
import { Sparkles } from 'lucide-react'

/**
 * EmptyState — shown when a chat session has no messages yet.
 * Displays suggestion chips that the user can click to start a conversation.
 */

const suggestions = [
  'Explain Docker in 3 sentences',
  'Write a Python quicksort function',
  'What is the difference between REST and GraphQL?',
  'Help me debug a JavaScript async error',
  'Explain machine learning to a 10-year-old',
  'Write a SQL query to find duplicate emails',
]

export default function EmptyState({ onSuggestionClick }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-fade-in">
      {/* Icon */}
      <div className="relative mb-6">
        <div className="bg-gradient-to-br from-indigo-500/20 to-purple-500/20 p-5 rounded-2xl border border-indigo-500/20">
          <Sparkles className="h-10 w-10 text-indigo-400" />
        </div>
        <div className="absolute -top-1 -right-1 h-4 w-4 bg-emerald-500 rounded-full animate-pulse border-2 border-slate-950" />
      </div>

      {/* Title */}
      <h2 className="text-2xl font-bold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent mb-2">
        How can I help you today?
      </h2>
      <p className="text-sm text-slate-500 max-w-md mb-8">
        Ask anything — I can write code, explain concepts, debug errors, and more.
        Choose a provider above to get started.
      </p>

      {/* Suggestion Chips */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl w-full">
        {suggestions.map((text, i) => (
          <button
            key={i}
            id={`suggestion-chip-${i}`}
            onClick={() => onSuggestionClick?.(text)}
            className="text-left p-3.5 rounded-xl border border-slate-800/80 bg-slate-900/30
                       text-sm text-slate-400 hover:text-slate-200 hover:border-indigo-500/30
                       hover:bg-indigo-500/5 transition-all duration-200 group"
          >
            <span className="text-indigo-400/60 group-hover:text-indigo-400 mr-2">→</span>
            {text}
          </button>
        ))}
      </div>
    </div>
  )
}
