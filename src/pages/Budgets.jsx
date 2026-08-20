import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import * as financeService from '../services/financeService'
import { useToast } from '../hooks/useToast'
import BudgetCard from '../components/BudgetCard'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import { EXPENSE_CATEGORIES } from '../data/demoData'
import { MONTH_NAMES } from '../utils/format'
import { PiggyBank } from 'lucide-react'

const now = new Date()

function BudgetForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState(
    initial || {
      category: EXPENSE_CATEGORIES[0],
      limit: '',
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    }
  )
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.limit || Number(form.limit) <= 0) {
      setError('Enter a valid monthly limit.')
      return
    }
    onSubmit({ ...form, limit: Number(form.limit) })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="text-sm text-rose-600 bg-rose-50 border border-rose-100 rounded-lg px-3 py-2">{error}</div>}
      <div>
        <label className="text-xs font-medium text-slate-500 mb-1 block">Category</label>
        <select
          value={form.category}
          onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400"
        >
          {EXPENSE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="text-xs font-medium text-slate-500 mb-1 block">Monthly Limit (₹)</label>
        <input
          type="number"
          min="0"
          value={form.limit}
          onChange={(e) => setForm((f) => ({ ...f, limit: e.target.value }))}
          placeholder="e.g. 10000"
          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-slate-500 mb-1 block">Month</label>
          <select
            value={form.month}
            onChange={(e) => setForm((f) => ({ ...f, month: Number(e.target.value) }))}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400"
          >
            {MONTH_NAMES.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 mb-1 block">Year</label>
          <input
            type="number"
            value={form.year}
            onChange={(e) => setForm((f) => ({ ...f, year: Number(e.target.value) }))}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400"
          />
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium rounded-lg text-slate-600 hover:bg-slate-100 transition">
          Cancel
        </button>
        <button type="submit" className="px-4 py-2 text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 transition">
          {initial ? 'Save Changes' : 'Create Budget'}
        </button>
      </div>
    </form>
  )
}

export default function Budgets() {
  const { showToast } = useToast()
  const [version, setVersion] = useState(0)
  const [formOpen, setFormOpen] = useState(false)
  const [editingBudget, setEditingBudget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const budgets = useMemo(() => financeService.getBudgets(), [version])
  const transactions = useMemo(() => financeService.getTransactions(), [version])

  const spentByCategory = useMemo(() => {
    const map = {}
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const d = new Date(t.date)
        const key = `${t.category}_${d.getMonth() + 1}_${d.getFullYear()}`
        map[key] = (map[key] || 0) + t.amount
      })
    return map
  }, [transactions])

  const openAdd = () => {
    setEditingBudget(null)
    setFormOpen(true)
  }

  const openEdit = (budget) => {
    setEditingBudget(budget)
    setFormOpen(true)
  }

  const handleSubmit = (data) => {
    if (editingBudget) {
      financeService.updateBudget(editingBudget.id, data)
      showToast('Budget updated.', 'success')
    } else {
      financeService.addBudget(data)
      showToast('Budget created.', 'success')
    }
    setVersion((v) => v + 1)
    setFormOpen(false)
  }

  const handleDelete = () => {
    if (!deleteTarget) return
    financeService.deleteBudget(deleteTarget.id)
    setVersion((v) => v + 1)
    showToast('Budget removed.', 'success')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Budgets</h1>
          <p className="text-sm text-slate-400 mt-0.5">Set monthly limits and track your spending.</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition w-fit"
        >
          <Plus size={16} />
          New Budget
        </button>
      </div>

      {budgets.length === 0 ? (
        <div className="rounded-2xl border border-slate-100 bg-white shadow-sm">
          <EmptyState icon={PiggyBank} title="No budgets yet" subtitle="Create a budget to start tracking category spending." />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {budgets.map((b) => {
            const key = `${b.category}_${b.month}_${b.year}`
            const spent = spentByCategory[key] || 0
            return (
              <BudgetCard key={b.id} budget={b} spent={spent} onEdit={openEdit} onDelete={setDeleteTarget} />
            )
          })}
        </div>
      )}

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editingBudget ? 'Edit Budget' : 'New Budget'}>
        <BudgetForm initial={editingBudget} onSubmit={handleSubmit} onCancel={() => setFormOpen(false)} />
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Budget"
        message={`Remove the ${deleteTarget?.category} budget? This action cannot be undone.`}
        confirmLabel="Delete"
      />
    </div>
  )
}
