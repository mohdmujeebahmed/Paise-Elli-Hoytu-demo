import { useState, useRef, useEffect } from 'react'
import { Menu, ChevronDown, RefreshCcw, LogOut, ShieldCheck } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import * as financeService from '../services/financeService'
import ConfirmDialog from './ConfirmDialog'

export default function Navbar({ onMenuClick, onDataReset }) {
  const { user, logout } = useAuth()
  const { showToast } = useToast()
  const [menuOpen, setMenuOpen] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const handleReset = () => {
    financeService.resetDemoData()
    showToast('Demo data has been reset.', 'success')
    onDataReset?.()
    setMenuOpen(false)
  }

  return (
    <header className="h-16 border-b border-slate-100 bg-white/80 backdrop-blur-sm sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100"
        >
          <Menu size={20} />
        </button>
        <div className="hidden sm:flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
          <ShieldCheck size={13} />
          Demo Authentication
        </div>
      </div>

      <div className="relative" ref={ref}>
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-slate-50 transition"
        >
          <div className="h-8 w-8 rounded-full bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center">
            {initials}
          </div>
          <span className="hidden sm:block text-sm font-medium text-slate-700">{user?.name}</span>
          <ChevronDown size={16} className="text-slate-400" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 animate-modal">
            <div className="px-3.5 py-2 border-b border-slate-100">
              <p className="text-sm font-semibold text-slate-800 truncate">{user?.name}</p>
              <p className="text-xs text-slate-400 truncate">{user?.email}</p>
            </div>
            <button
              onClick={() => {
                setMenuOpen(false)
                setConfirmReset(true)
              }}
              className="w-full flex items-center gap-2 px-3.5 py-2 text-sm text-slate-600 hover:bg-slate-50"
            >
              <RefreshCcw size={15} />
              Reset Demo Data
            </button>
            <button
              onClick={logout}
              className="w-full flex items-center gap-2 px-3.5 py-2 text-sm text-rose-600 hover:bg-rose-50"
            >
              <LogOut size={15} />
              Logout
            </button>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={handleReset}
        title="Reset Demo Data"
        message="This will erase your current transactions and budgets, and restore the original sample demo data. This cannot be undone."
        confirmLabel="Reset Data"
      />
    </header>
  )
}
