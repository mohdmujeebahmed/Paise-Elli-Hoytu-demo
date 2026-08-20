import { useMemo, useState } from 'react'
import { Wallet2, TrendingUp, TrendingDown, Receipt, Plus } from 'lucide-react'
import * as financeService from '../services/financeService'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import SummaryCard from '../components/SummaryCard'
import { IncomeExpenseChart, CategoryPieChart } from '../components/Chart'
import Modal from '../components/Modal'
import TransactionForm from '../components/TransactionForm'
import { formatCurrency } from '../utils/format'

export default function Dashboard() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const [version, setVersion] = useState(0)
  const [addOpen, setAddOpen] = useState(false)

  const transactions = useMemo(() => financeService.getTransactions(), [version])

  const now = new Date()
  const thisMonthTxns = useMemo(
    () =>
      transactions.filter((t) => {
        const d = new Date(t.date)
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
      }),
    [transactions]
  )

  const totals = useMemo(() => {
    const income = thisMonthTxns
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0)
    const expense = thisMonthTxns
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0)
    return { income, expense, balance: income - expense }
  }, [thisMonthTxns])

  const categoryData = useMemo(() => {
    const map = {}
    thisMonthTxns
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount
      })
    return Object.entries(map).map(([name, value]) => ({ name, value }))
  }, [thisMonthTxns])

  const recentTxns = transactions.slice(0, 5)

  const firstName = (user?.name || 'there').split(' ')[0]
  const greeting = (() => {
    const h = now.getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  })()

  const handleAdd = (data) => {
    financeService.addTransaction(data)
    setVersion((v) => v + 1)
    setAddOpen(false)
    showToast('Transaction added.', 'success')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {greeting}, {firstName}!
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">Here's your financial summary for this month.</p>
        </div>
        <button
          onClick={() => setAddOpen(true)}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition w-fit"
        >
          <Plus size={16} />
          Add Transaction
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard label="Total Balance" value={formatCurrency(totals.balance)} icon={Wallet2} tone="brand" />
        <SummaryCard label="Total Income" value={formatCurrency(totals.income)} icon={TrendingUp} tone="positive" />
        <SummaryCard label="Total Expenses" value={formatCurrency(totals.expense)} icon={TrendingDown} tone="negative" />
        <SummaryCard label="Transactions" value={thisMonthTxns.length} icon={Receipt} hint="This month" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-100 bg-white shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-1">Income vs Expense</h3>
          <p className="text-xs text-slate-400 mb-2">This month's cash flow</p>
          <IncomeExpenseChart income={totals.income} expense={totals.expense} />
        </div>
        <div className="rounded-2xl border border-slate-100 bg-white shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-1">Expenses by Category</h3>
          <p className="text-xs text-slate-400 mb-2">Where your money went</p>
          <CategoryPieChart data={categoryData} />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white shadow-sm p-5">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">Recent Transactions</h3>
        {recentTxns.length === 0 ? (
          <p className="text-sm text-slate-400">No transactions yet.</p>
        ) : (
          <div className="divide-y divide-slate-50">
            {recentTxns.map((t) => (
              <div key={t.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="text-sm font-medium text-slate-700">{t.description}</p>
                  <p className="text-xs text-slate-400">
                    {t.category} · {new Date(t.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                  </p>
                </div>
                <p className={`text-sm font-semibold ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {t.type === 'income' ? '+' : '-'}
                  {formatCurrency(t.amount)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Transaction">
        <TransactionForm onSubmit={handleAdd} onCancel={() => setAddOpen(false)} />
      </Modal>
    </div>
  )
}
