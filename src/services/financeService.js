// financeService.js
// A local, localStorage-backed "service layer" that mimics what a real REST API
// client would expose. Swap this file for an Axios-based client later and the
// rest of the app (components/pages) would not need to change.

import { generateDemoTransactions, generateDemoBudgets, uid } from '../data/demoData'

const KEYS = {
  USERS: 'peh_users',
  SESSION: 'peh_session',
  TXNS: (userId) => `peh_txns_${userId}`,
  BUDGETS: (userId) => `peh_budgets_${userId}`,
  SEEDED: (userId) => `peh_seeded_${userId}`,
}

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

function delay(ms = 250) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// ---------- Auth ----------

const DEMO_EMAIL = 'demo@paise.com'
const DEMO_PASSWORD = 'demo1234'

// Ensures a ready-to-use demo account exists so a panel/reviewer can log in
// instantly without signing up first.
export function ensureDemoUser() {
  const users = read(KEYS.USERS, [])
  const exists = users.some((u) => u.email.toLowerCase() === DEMO_EMAIL)
  if (exists) return
  const user = { id: uid('user'), name: 'Demo User', email: DEMO_EMAIL, password: DEMO_PASSWORD }
  users.push(user)
  write(KEYS.USERS, users)
  seedDemoDataIfNeeded(user.id)
}

export async function signup({ name, email, password }) {
  await delay(300)
  const users = read(KEYS.USERS, [])
  const exists = users.some((u) => u.email.toLowerCase() === email.toLowerCase())
  if (exists) {
    throw new Error('An account with this email already exists.')
  }
  const user = { id: uid('user'), name, email, password }
  users.push(user)
  write(KEYS.USERS, users)
  seedDemoDataIfNeeded(user.id)
  const session = { id: user.id, name: user.name, email: user.email }
  write(KEYS.SESSION, session)
  return session
}

export async function login({ email, password }) {
  await delay(300)
  const users = read(KEYS.USERS, [])
  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase())
  if (!user || user.password !== password) {
    throw new Error('Invalid email or password.')
  }
  seedDemoDataIfNeeded(user.id)
  const session = { id: user.id, name: user.name, email: user.email }
  write(KEYS.SESSION, session)
  return session
}

export function logout() {
  localStorage.removeItem(KEYS.SESSION)
}

export function getCurrentUser() {
  return read(KEYS.SESSION, null)
}

function seedDemoDataIfNeeded(userId) {
  const seeded = read(KEYS.SEEDED(userId), false)
  if (seeded) return
  write(KEYS.TXNS(userId), generateDemoTransactions())
  write(KEYS.BUDGETS(userId), generateDemoBudgets())
  write(KEYS.SEEDED(userId), true)
}

function requireUser() {
  const user = getCurrentUser()
  if (!user) throw new Error('Not authenticated.')
  return user
}

// ---------- Transactions ----------

export function getTransactions() {
  const user = requireUser()
  return read(KEYS.TXNS(user.id), [])
}

export function addTransaction(txn) {
  const user = requireUser()
  const txns = read(KEYS.TXNS(user.id), [])
  const newTxn = { id: uid('txn'), ...txn, amount: Number(txn.amount) }
  const updated = [newTxn, ...txns]
  write(KEYS.TXNS(user.id), updated)
  return newTxn
}

export function updateTransaction(id, patch) {
  const user = requireUser()
  const txns = read(KEYS.TXNS(user.id), [])
  const updated = txns.map((t) =>
    t.id === id ? { ...t, ...patch, amount: Number(patch.amount ?? t.amount) } : t
  )
  write(KEYS.TXNS(user.id), updated)
  return updated.find((t) => t.id === id)
}

export function deleteTransaction(id) {
  const user = requireUser()
  const txns = read(KEYS.TXNS(user.id), [])
  write(
    KEYS.TXNS(user.id),
    txns.filter((t) => t.id !== id)
  )
}

// ---------- Budgets ----------

export function getBudgets() {
  const user = requireUser()
  return read(KEYS.BUDGETS(user.id), [])
}

export function addBudget(budget) {
  const user = requireUser()
  const budgets = read(KEYS.BUDGETS(user.id), [])
  const newBudget = { id: uid('bud'), ...budget, limit: Number(budget.limit) }
  const updated = [newBudget, ...budgets]
  write(KEYS.BUDGETS(user.id), updated)
  return newBudget
}

export function updateBudget(id, patch) {
  const user = requireUser()
  const budgets = read(KEYS.BUDGETS(user.id), [])
  const updated = budgets.map((b) =>
    b.id === id ? { ...b, ...patch, limit: Number(patch.limit ?? b.limit) } : b
  )
  write(KEYS.BUDGETS(user.id), updated)
  return updated.find((b) => b.id === id)
}

export function deleteBudget(id) {
  const user = requireUser()
  const budgets = read(KEYS.BUDGETS(user.id), [])
  write(
    KEYS.BUDGETS(user.id),
    budgets.filter((b) => b.id !== id)
  )
}

// ---------- Demo reset ----------

export function resetDemoData() {
  const user = requireUser()
  write(KEYS.TXNS(user.id), generateDemoTransactions())
  write(KEYS.BUDGETS(user.id), generateDemoBudgets())
}
