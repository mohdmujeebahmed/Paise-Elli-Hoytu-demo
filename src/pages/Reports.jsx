import { useMemo, useState } from 'react'
import { Download } from 'lucide-react'
import * as financeService from '../services/financeService'
import { useToast } from '../hooks/useToast'
import { formatCurrency, MONTH_NAMES } from '../utils/format'
import { downloadTransactionsCsv } from '../utils/csv'
import SummaryCard from '../components/SummaryCard'
import { Wallet2, TrendingUp, TrendingDown } from 'lucide-react'
import EmptyState from '../components/EmptyState'
import { FileBarChart } from 'lucide-react'

const now = new Date()

export default function Reports() {
  const { showToast } = useToast()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())

  const transactions = useMemo(() => financeService.getTransactions(), [])

  const filtered = useMemo(
    () =>
      transactions.filter((t) => {
        const d = new Date(t.date)
        return d.getMonth() + 1 === month && d.getFullYear() === year
      }),
    [transactions, month, year]
  )

  const totals = useMemo(() => {
    const income = filtered.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const expense = filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    return { income, expense, balance: income - expense }
  }, [filtered])

  const categoryBreakdown = useMemo(() => {
    const map = {}
    filtered
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount
      })
    return Object.entries(map).sort((a, b) => b[1] - a[1])
  }, [filtered])

  const years = useMemo(() => {
    const set = new Set(transactions.map((t) => new Date(t.date).getFullYear()))
    set.add(now.getFullYear())
    return [...set].sort((a, b) => b - a)
  }, [transactions])

  const handleExport = () => {
    if (filtered.length === 0) {
      showToast('No transactions to export for this period.', 'error')
      return
    }
    downloadTransactionsCsv(filtered, `paise-elli-hoytu_${MONTH_NAMES[month - 1]}_${year}.csv`)
    showToast('CSV downloaded.', 'success')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Reports</h1>
          <p className="text-sm text-slate-400 mt-0.5">Review and export your monthly financial reports.</p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition w-fit"
        >
          <Download size={16} />
          Download CSV
        </button>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white shadow-sm p-4 flex flex-wrap gap-3">
        <select
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
          className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400"
        >
          {MONTH_NAMES.map((m, i) => (
            <option key={m} value={i + 1}>
              {m}
            </option>
          ))}
        </select>
        <select
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400"
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SummaryCard label="Total Income" value={formatCurrency(totals.income)} icon={TrendingUp} tone="positive" />
        <SummaryCard label="Total Expenses" value={formatCurrency(totals.expense)} icon={TrendingDown} tone="negative" />
        <SummaryCard label="Balance" value={formatCurrency(totals.balance)} icon={Wallet2} tone="brand" />
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white shadow-sm p-5">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">
          Category-wise Expenses — {MONTH_NAMES[month - 1]} {year}
        </h3>
        {categoryBreakdown.length === 0 ? (
          <EmptyState icon={FileBarChart} title="No expenses in this period" subtitle="Try selecting a different month or year." />
        ) : (
          <div className="space-y-3">
            {categoryBreakdown.map(([category, amount]) => {
              const pct = totals.expense > 0 ? (amount / totals.expense) * 100 : 0
              return (
                <div key={category}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-slate-600">{category}</span>
                    <span className="text-slate-500">{formatCurrency(amount)}</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
