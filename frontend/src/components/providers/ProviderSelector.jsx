import React, { useState, useRef, useEffect } from 'react'
import { ChevronDown, Check, AlertCircle } from 'lucide-react'
import { useProviders } from '../../context/ProviderContext'
import { PROVIDER_META } from './ProviderBadge'

/**
 * ProviderSelector — dropdown to pick provider + model.
 * Shows provider status (configured/offline) and available models.
 */
export default function ProviderSelector() {
  const {
    providers,
    selectedProvider,
    selectedModel,
    currentModels,
    isConfigured,
    setProvider,
    setModel,
  } = useProviders()

  const [open, setOpen] = useState(false)
  const [modelOpen, setModelOpen] = useState(false)
  const dropdownRef = useRef(null)

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false)
        setModelOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const currentMeta = PROVIDER_META[selectedProvider] || { icon: '🤖', name: selectedProvider }

  return (
    <div className="relative flex items-center gap-2" ref={dropdownRef}>
      {/* Provider Button */}
      <button
        id="provider-selector-btn"
        onClick={() => { setOpen(!open); setModelOpen(false) }}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-700
                   bg-slate-800/80 hover:bg-slate-700 text-sm transition-all duration-200"
      >
        <span>{currentMeta.icon}</span>
        <span className="text-slate-200 font-medium">{currentMeta.name}</span>
        {!isConfigured && <AlertCircle className="h-3.5 w-3.5 text-red-400" />}
        <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Model Button */}
      <button
        id="model-selector-btn"
        onClick={() => { setModelOpen(!modelOpen); setOpen(false) }}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-700/50
                   bg-slate-800/50 hover:bg-slate-700 text-xs text-slate-400 hover:text-slate-200
                   transition-all duration-200"
      >
        <span>{selectedModel}</span>
        <ChevronDown className={`h-3 w-3 transition-transform ${modelOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Provider Dropdown */}
      {open && (
        <div className="absolute top-full left-0 mt-2 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl
                        shadow-black/40 overflow-hidden z-50 animate-slide-down">
          <div className="p-2 border-b border-slate-800">
            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider px-2 py-1">
              Select Provider
            </p>
          </div>
          <div className="p-1.5 max-h-80 overflow-y-auto">
            {providers.map((p) => {
              const meta = PROVIDER_META[p.id] || { icon: '🤖', name: p.name }
              const isActive = p.id === selectedProvider
              return (
                <button
                  key={p.id}
                  id={`provider-option-${p.id}`}
                  onClick={() => { setProvider(p.id); setOpen(false) }}
                  disabled={!p.is_configured}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150
                    ${isActive
                      ? 'bg-indigo-500/15 text-indigo-300'
                      : p.is_configured
                        ? 'text-slate-300 hover:bg-slate-800'
                        : 'text-slate-600 cursor-not-allowed opacity-50'
                    }`}
                >
                  <span className="text-lg">{meta.icon}</span>
                  <div className="flex-1 text-left">
                    <p className="font-medium">{p.name}</p>
                    <p className="text-[10px] text-slate-500">
                      {p.models?.length || 0} model{(p.models?.length || 0) !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {p.is_configured ? (
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    ) : (
                      <span className="text-[10px] text-slate-600">No API key</span>
                    )}
                    {isActive && <Check className="h-4 w-4 text-indigo-400" />}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Model Dropdown */}
      {modelOpen && (
        <div className="absolute top-full left-0 mt-2 ml-[calc(100%-10rem)] w-56 bg-slate-900 border border-slate-700
                        rounded-xl shadow-2xl shadow-black/40 overflow-hidden z-50 animate-slide-down">
          <div className="p-2 border-b border-slate-800">
            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider px-2 py-1">
              Select Model
            </p>
          </div>
          <div className="p-1.5">
            {currentModels.map((m) => {
              const isActive = m.id === selectedModel
              return (
                <button
                  key={m.id}
                  id={`model-option-${m.id}`}
                  onClick={() => { setModel(m.id); setModelOpen(false) }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all duration-150
                    ${isActive ? 'bg-indigo-500/15 text-indigo-300' : 'text-slate-300 hover:bg-slate-800'}`}
                >
                  <div>
                    <p className="font-medium">{m.name}</p>
                    <p className="text-[10px] text-slate-500">
                      {m.context_window ? `${(m.context_window / 1000).toFixed(0)}K context` : ''}
                    </p>
                  </div>
                  {isActive && <Check className="h-4 w-4 text-indigo-400" />}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
