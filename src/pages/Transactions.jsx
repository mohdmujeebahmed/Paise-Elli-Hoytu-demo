import { useMemo, useState } from 'react'
import { Search, Plus, ListFilter } from 'lucide-react'
import * as financeService from '../services/financeService'
import { useToast } from '../hooks/useToast'
import TransactionTable from '../components/TransactionTable'
import TransactionForm from '../components/TransactionForm'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../data/demoData'

const ALL_CATEGORIES = [...new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])]

export default function Transactions() {
  const { showToast } = useToast()
  const [version, setVersion] = useState(0)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')

  const [formOpen, setFormOpen] = useState(false)
  const [editingTxn, setEditingTxn] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const transactions = useMemo(() => financeService.getTransactions(), [version])

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      const matchesSearch =
        !search ||
        t.description.toLowerCase().includes(search.toLowerCase()) ||
        t.category.toLowerCase().includes(search.toLowerCase())
      const matchesType = typeFilter === 'all' || t.type === typeFilter
      const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter
      return matchesSearch && matchesType && matchesCategory
    })
  }, [transactions, search, typeFilter, categoryFilter])

  const openAdd = () => {
    setEditingTxn(null)
    setFormOpen(true)
  }

  const openEdit = (txn) => {
    setEditingTxn(txn)
    setFormOpen(true)
  }

  const handleSubmit = (data) => {
    if (editingTxn) {
      financeService.updateTransaction(editingTxn.id, data)
      showToast('Transaction updated.', 'success')
    } else {
      financeService.addTransaction(data)
      showToast('Transaction added.', 'success')
    }
    setVersion((v) => v + 1)
    setFormOpen(false)
  }

  const handleDelete = () => {
    if (!deleteTarget) return
    financeService.deleteTransaction(deleteTarget.id)
    setVersion((v) => v + 1)
    showToast('Transaction deleted.', 'success')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Transactions</h1>
          <p className="text-sm text-slate-400 mt-0.5">{filtered.length} of {transactions.length} transactions</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition w-fit"
        >
          <Plus size={16} />
          Add Transaction
        </button>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white shadow-sm p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by description or category..."
            className="w-full rounded-xl border border-slate-200 pl-9 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400"
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400"
          >
            <option value="all">All Categories</option>
            {ALL_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white shadow-sm p-4 sm:p-5">
        <TransactionTable transactions={filtered} onEdit={openEdit} onDelete={setDeleteTarget} />
      </div>

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editingTxn ? 'Edit Transaction' : 'Add Transaction'}>
        <TransactionForm initial={editingTxn} onSubmit={handleSubmit} onCancel={() => setFormOpen(false)} />
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Transaction"
        message={`Delete "${deleteTarget?.description}"? This action cannot be undone.`}
        confirmLabel="Delete"
      />
    </div>
  )
}
