import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { formatCurrency } from '../utils/format'
import EmptyState from './EmptyState'
import { PieChart as PieIcon } from 'lucide-react'

const PIE_COLORS = ['#6366f1', '#f43f5e', '#f59e0b', '#10b981', '#0ea5e9', '#a855f7', '#94a3b8']

export function IncomeExpenseChart({ income, expense }) {
  const data = [
    { name: 'Income', value: income, fill: '#10b981' },
    { name: 'Expense', value: expense, fill: '#f43f5e' },
  ]

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} barSize={64}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: '#94a3b8', fontSize: 11 }}
          tickFormatter={(v) => `₹${v / 1000}k`}
        />
        <Tooltip
          formatter={(value) => formatCurrency(value)}
          contentStyle={{ borderRadius: 12, border: '1px solid #f1f5f9', fontSize: 13 }}
        />
        <Bar dataKey="value" radius={[8, 8, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function CategoryPieChart({ data }) {
  const total = data.reduce((sum, d) => sum + d.value, 0)
  if (total === 0) {
    return <EmptyState icon={PieIcon} title="No expenses yet" subtitle="Add an expense to see the breakdown." />
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={60} outerRadius={95} paddingAngle={2}>
          {data.map((entry, index) => (
            <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value) => formatCurrency(value)}
          contentStyle={{ borderRadius: 12, border: '1px solid #f1f5f9', fontSize: 13 }}
        />
        <Legend
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: 12, color: '#64748b' }}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
