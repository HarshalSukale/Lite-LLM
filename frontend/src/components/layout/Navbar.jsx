import React from 'react'
import { LogOut, User } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import ProviderSelector from '../providers/ProviderSelector'

/**
 * Navbar — top header bar with provider selector and user menu.
 */
export default function Navbar() {
  const { user, logout } = useAuth()

  return (
    <header className="h-14 border-b border-slate-800 bg-slate-900/40 backdrop-blur-md px-4 flex items-center justify-between flex-shrink-0 z-20">
      {/* Left: Provider Selector */}
      <div className="flex items-center gap-3">
        <ProviderSelector />
      </div>

      {/* Right: User Info + Logout */}
      <div className="flex items-center gap-3">
        {/* User Badge */}
        <div className="flex items-center gap-2 bg-slate-800/60 pl-2 pr-1 py-1 rounded-full border border-slate-700/50">
          <div className="h-6 w-6 rounded-full bg-indigo-600/30 border border-indigo-500/50
                          flex items-center justify-center">
            <User className="h-3.5 w-3.5 text-indigo-300" />
          </div>
          <span className="text-xs text-slate-400 max-w-[120px] truncate">
            {user?.full_name || user?.email || 'User'}
          </span>
          <button
            id="logout-btn"
            onClick={logout}
            className="p-1.5 rounded-full hover:bg-slate-700/60 text-slate-500 hover:text-red-400 transition-colors"
            title="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  )
}
