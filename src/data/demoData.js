// Generates realistic demo transactions & budgets for a freshly-created demo user.
// Dates are relative to "today" so the dashboard always looks current.

const CATEGORIES_EXPENSE = [
  'Food',
  'Rent',
  'Travel',
  'Shopping',
  'Bills',
  'Entertainment',
  'Other',
]

function dateInCurrentMonth(day) {
  const now = new Date()
  const d = new Date(now.getFullYear(), now.getMonth(), day)
  return d.toISOString().slice(0, 10)
}

function uid(prefix = 'txn') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}

export function generateDemoTransactions() {
  const today = new Date().getDate()
  const clampDay = (d) => Math.min(d, Math.max(today - 1, 1))

  const income = [
    {
      id: uid('inc'),
      type: 'income',
      category: 'Salary',
      description: 'Monthly salary credited',
      amount: 50000,
      date: dateInCurrentMonth(clampDay(1)),
    },
    {
      id: uid('inc'),
      type: 'income',
      category: 'Freelance',
      description: 'Freelance web project payout',
      amount: 8000,
      date: dateInCurrentMonth(clampDay(10)),
    },
  ]

  const expenses = [
    { category: 'Food', description: 'Groceries & dining out', amount: 4500, day: 3 },
    { category: 'Rent', description: 'Monthly house rent', amount: 12000, day: 2 },
    { category: 'Travel', description: 'Cab rides & fuel', amount: 3000, day: 6 },
    { category: 'Shopping', description: 'Clothing & essentials', amount: 5000, day: 12 },
    { category: 'Bills', description: 'Electricity & internet bill', amount: 2500, day: 8 },
    { category: 'Entertainment', description: 'Movies & subscriptions', amount: 1500, day: 15 },
  ].map((e) => ({
    id: uid('exp'),
    type: 'expense',
    category: e.category,
    description: e.description,
    amount: e.amount,
    date: dateInCurrentMonth(clampDay(e.day)),
  }))

  return [...income, ...expenses].sort((a, b) => new Date(b.date) - new Date(a.date))
}

export function generateDemoBudgets() {
  const now = new Date()
  return [
    {
      id: uid('bud'),
      category: 'Food',
      limit: 10000,
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    },
    {
      id: uid('bud'),
      category: 'Shopping',
      limit: 4000,
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    },
    {
      id: uid('bud'),
      category: 'Entertainment',
      limit: 2000,
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    },
  ]
}

export const EXPENSE_CATEGORIES = CATEGORIES_EXPENSE
export const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Business', 'Investment', 'Gift', 'Other']
export { uid }
