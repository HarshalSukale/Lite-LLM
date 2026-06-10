import React from 'react'

/**
 * ProviderBadge — small inline badge showing provider name + icon + status.
 * Used in message bubbles and sidebar.
 */

const PROVIDER_META = {
  openai:    { icon: '⚡', name: 'OpenAI',     color: 'text-emerald-400' },
  anthropic: { icon: '🎨', name: 'Claude',     color: 'text-orange-400' },
  gemini:    { icon: '✨', name: 'Gemini',     color: 'text-blue-400' },
  deepseek:  { icon: '🧠', name: 'DeepSeek',   color: 'text-cyan-400' },
  xai:       { icon: '🛸', name: 'Grok',       color: 'text-purple-400' },
  nvidia:    { icon: '🟢', name: 'NVIDIA NIM', color: 'text-green-400' },
  ollama:    { icon: '🦙', name: 'Ollama',     color: 'text-yellow-400' },
}

export default function ProviderBadge({ provider, model, showModel = false, isConfigured = true, size = 'sm' }) {
  const meta = PROVIDER_META[provider] || { icon: '🤖', name: provider, color: 'text-slate-400' }

  return (
    <span className={`inline-flex items-center gap-1.5 ${size === 'sm' ? 'text-[11px]' : 'text-xs'}`}>
      <span>{meta.icon}</span>
      <span className={meta.color}>{meta.name}</span>
      {showModel && model && (
        <span className="text-slate-500">· {model}</span>
      )}
      {!isConfigured && (
        <span className="h-1.5 w-1.5 rounded-full bg-red-500" title="Not configured" />
      )}
    </span>
  )
}

export { PROVIDER_META }
