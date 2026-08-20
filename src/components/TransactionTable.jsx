import { Pencil, Trash2, ArrowUpCircle, ArrowDownCircle } from 'lucide-react'
import { formatCurrency, formatDate } from '../utils/format'
import EmptyState from './EmptyState'

export default function TransactionTable({ transactions, onEdit, onDelete }) {
  if (transactions.length === 0) {
    return (
      <EmptyState
        title="No transactions found"
        subtitle="Try adjusting your search or filters, or add a new transaction."
      />
    )
  }

  return (
    <div className="overflow-x-auto -mx-2 sm:mx-0">
      <table className="w-full text-sm min-w-[640px]">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wide text-slate-400 border-b border-slate-100">
            <th className="py-3 px-3 font-medium">Date</th>
            <th className="py-3 px-3 font-medium">Type</th>
            <th className="py-3 px-3 font-medium">Category</th>
            <th className="py-3 px-3 font-medium">Description</th>
            <th className="py-3 px-3 font-medium text-right">Amount</th>
            <th className="py-3 px-3 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((t) => (
            <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50/70 transition-colors group">
              <td className="py-3 px-3 text-slate-500 whitespace-nowrap">{formatDate(t.date)}</td>
              <td className="py-3 px-3">
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full ${
                    t.type === 'income'
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-rose-50 text-rose-600'
                  }`}
                >
                  {t.type === 'income' ? <ArrowUpCircle size={12} /> : <ArrowDownCircle size={12} />}
                  {t.type === 'income' ? 'Income' : 'Expense'}
                </span>
              </td>
              <td className="py-3 px-3 text-slate-600">{t.category}</td>
              <td className="py-3 px-3 text-slate-600 max-w-[220px] truncate">{t.description}</td>
              <td
                className={`py-3 px-3 text-right font-semibold whitespace-nowrap ${
                  t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {t.type === 'income' ? '+' : '-'}
                {formatCurrency(t.amount)}
              </td>
              <td className="py-3 px-3">
                <div className="flex items-center justify-end gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => onEdit(t)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => onDelete(t)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
