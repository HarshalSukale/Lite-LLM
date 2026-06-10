import React from 'react'
import { Loader2 } from 'lucide-react'

/**
 * LoadingSpinner — centered loading animation with optional label.
 */
export default function LoadingSpinner({ label = 'Loading...', className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 p-8 ${className}`}>
      <Loader2 className="h-8 w-8 text-indigo-400 animate-spin" />
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  )
}
