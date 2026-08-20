import { AlertTriangle, Pencil, Trash2 } from 'lucide-react'
import { formatCurrency, MONTH_NAMES } from '../utils/format'

export default function BudgetCard({ budget, spent, onEdit, onDelete }) {
  const remaining = budget.limit - spent
  const pct = Math.min((spent / budget.limit) * 100, 100)
  const overBudget = spent > budget.limit

  return (
    <div className="rounded-2xl border border-slate-100 bg-white shadow-sm p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="font-semibold text-slate-800">{budget.category}</p>
          <p className="text-xs text-slate-400">
            {MONTH_NAMES[budget.month - 1]} {budget.year}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onEdit(budget)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={() => onDelete(budget)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className="flex items-baseline justify-between mb-2">
        <span className={`text-lg font-bold ${overBudget ? 'text-rose-600' : 'text-slate-800'}`}>
          {formatCurrency(spent)}
        </span>
        <span className="text-sm text-slate-400">/ {formatCurrency(budget.limit)}</span>
      </div>

      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${
            overBudget ? 'bg-rose-500' : pct > 80 ? 'bg-amber-400' : 'bg-emerald-500'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="mt-3">
        {overBudget ? (
          <div className="flex items-center gap-1.5 text-xs font-medium text-rose-600 bg-rose-50 px-2.5 py-1.5 rounded-lg w-fit">
            <AlertTriangle size={13} />
            Over budget by {formatCurrency(spent - budget.limit)}
          </div>
        ) : (
          <p className="text-xs text-slate-400">{formatCurrency(remaining)} remaining</p>
        )}
      </div>
    </div>
  )
}
