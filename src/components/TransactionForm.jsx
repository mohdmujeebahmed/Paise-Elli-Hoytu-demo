import { useState, useEffect } from 'react'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../data/demoData'

const todayStr = () => new Date().toISOString().slice(0, 10)

const emptyForm = {
  type: 'expense',
  amount: '',
  category: EXPENSE_CATEGORIES[0],
  description: '',
  date: todayStr(),
}

export default function TransactionForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState(initial || emptyForm)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    setForm(initial || emptyForm)
    setErrors({})
  }, [initial])

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  const handleTypeChange = (type) => {
    const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
    setForm((f) => ({ ...f, type, category: list[0] }))
  }

  const validate = () => {
    const errs = {}
    if (!form.amount || Number(form.amount) <= 0) errs.amount = 'Enter a valid amount'
    if (!form.category) errs.category = 'Select a category'
    if (!form.date) errs.date = 'Select a date'
    if (!form.description || !form.description.trim()) errs.description = 'Description is required'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    onSubmit({ ...form, amount: Number(form.amount) })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        {['expense', 'income'].map((t) => (
          <button
            type="button"
            key={t}
            onClick={() => handleTypeChange(t)}
            className={`py-2.5 rounded-xl text-sm font-semibold capitalize border transition ${
              form.type === t
                ? t === 'income'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                  : 'bg-rose-50 border-rose-300 text-rose-700'
                : 'border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div>
        <label className="text-xs font-medium text-slate-500 mb-1 block">Amount (₹)</label>
        <input
          type="number"
          min="0"
          step="1"
          value={form.amount}
          onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
          placeholder="e.g. 1500"
          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 ${
            errors.amount ? 'border-rose-300' : 'border-slate-200 focus:border-indigo-400'
          }`}
        />
        {errors.amount && <p className="text-xs text-rose-500 mt-1">{errors.amount}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-slate-500 mb-1 block">Category</label>
          <select
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 mb-1 block">Date</label>
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 ${
              errors.date ? 'border-rose-300' : 'border-slate-200 focus:border-indigo-400'
            }`}
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-slate-500 mb-1 block">Description</label>
        <input
          type="text"
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          placeholder="e.g. Grocery shopping at BigBasket"
          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 ${
            errors.description ? 'border-rose-300' : 'border-slate-200 focus:border-indigo-400'
          }`}
        />
        {errors.description && <p className="text-xs text-rose-500 mt-1">{errors.description}</p>}
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium rounded-lg text-slate-600 hover:bg-slate-100 transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 transition"
        >
          {initial ? 'Save Changes' : 'Add Transaction'}
        </button>
      </div>
    </form>
  )
}
