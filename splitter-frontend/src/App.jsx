import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'

const API = 'http://localhost:3000'

const fmt = (n) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(n)

const AVATAR_COLORS = [
  '#7c3aed', '#4f46e5', '#db2777', '#0891b2',
  '#059669', '#d97706', '#dc2626', '#7c3aed',
]
const avatarBg = (name = '') => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length]

// ── primitives ───────────────────────────────────────────────────────────────

function Card({ children, className = '' }) {
  return (
    <div className={`bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl ${className}`}>
      {children}
    </div>
  )
}

function SectionHeading({ step, label }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <span className="w-7 h-7 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
        {step}
      </span>
      <h2 className="text-base font-semibold text-white">{label}</h2>
    </div>
  )
}

function TextInput({ value, onChange, placeholder, type = 'text', onKeyDown }) {
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      onKeyDown={onKeyDown}
      placeholder={placeholder}
      className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm
                 text-zinc-100 placeholder-zinc-500 outline-none
                 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/25 transition-all"
    />
  )
}

function Btn({ onClick, children, disabled = false, variant = 'primary' }) {
  const base = 'rounded-xl px-4 py-2.5 text-sm font-semibold transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed'
  const styles = variant === 'primary'
    ? 'bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-900/40'
    : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700'
  return (
    <button onClick={onClick} disabled={disabled} className={`${base} ${styles}`}>
      {children}
    </button>
  )
}

function Avatar({ name }) {
  return (
    <div
      className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
      style={{ background: avatarBg(name) }}
    >
      {name[0]?.toUpperCase()}
    </div>
  )
}

function Divider() {
  return <div className="border-t border-zinc-800 my-5" />
}

function EmptyNote({ children }) {
  return <p className="text-zinc-600 text-sm text-center py-6">{children}</p>
}

// ── app ───────────────────────────────────────────────────────────────────────

export default function App() {
  const [users, setUsers]             = useState([])
  const [expenses, setExpenses]       = useState([])
  const [settlements, setSettlements] = useState(null)
  const [userName, setUserName]       = useState('')
  const [expForm, setExpForm]         = useState({ description: '', amount: '', paidById: '' })
  const [loading, setLoading]         = useState(false)

  const fetchAll = useCallback(async () => {
    try {
      const [u, e, s] = await Promise.all([
        axios.get(`${API}/users`),
        axios.get(`${API}/expenses`),
        axios.get(`${API}/settlements`),
      ])
      setUsers(u.data)
      setExpenses(e.data)
      setSettlements(s.data)
    } catch { /* backend not ready */ }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  const addUser = async () => {
    if (!userName.trim()) return
    setLoading(true)
    await axios.post(`${API}/users`, { name: userName.trim() })
    setUserName('')
    await fetchAll()
    setLoading(false)
  }

  const addExpense = async () => {
    const { description, amount, paidById } = expForm
    if (!description.trim() || !amount || !paidById) return
    setLoading(true)
    await axios.post(`${API}/expenses`, {
      description: description.trim(),
      amount: parseFloat(amount),
      paidById,
    })
    setExpForm({ description: '', amount: '', paidById: '' })
    await fetchAll()
    setLoading(false)
  }

  // ── render ──────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-zinc-950 px-4 py-10">
      <div className="max-w-lg mx-auto space-y-5">

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-white tracking-tight">
            🏠 Roommate Bill Splitter
          </h1>
          <p className="text-zinc-500 text-sm mt-1">Track expenses, settle up fairly</p>
        </div>

        {/* ── Card 1: Roommates ───────────────────────────────────────────── */}
        <Card>
          <SectionHeading step="1" label="Roommates" />

          <div className="flex gap-2 mb-4">
            <TextInput
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Enter name — Rahul, Priya, Arjun…"
              onKeyDown={(e) => e.key === 'Enter' && addUser()}
            />
            <Btn onClick={addUser} disabled={loading || !userName.trim()}>
              + Add
            </Btn>
          </div>

          {users.length === 0 ? (
            <EmptyNote>No roommates added yet</EmptyNote>
          ) : (
            <ul className="space-y-2">
              {users.map((u, i) => (
                <li key={u.id} className="flex items-center gap-3 bg-zinc-800/60 rounded-xl px-4 py-3">
                  <Avatar name={u.name} />
                  <span className="flex-1 text-sm font-medium text-zinc-200">{u.name}</span>
                  <span className="text-xs text-zinc-600">#{i + 1}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* ── Card 2: Add Expense ─────────────────────────────────────────── */}
        <Card>
          <SectionHeading step="2" label="Add an Expense" />

          <div className="space-y-3">
            <TextInput
              value={expForm.description}
              onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
              placeholder="What was bought? — Groceries, Rent, Zomato…"
            />

            <div className="grid grid-cols-2 gap-3">
              {/* Amount */}
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 text-sm select-none">
                  ₹
                </span>
                <input
                  type="number"
                  min="0"
                  value={expForm.amount}
                  onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })}
                  placeholder="0"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl pl-8 pr-4 py-2.5
                             text-sm text-zinc-100 placeholder-zinc-500 outline-none
                             focus:border-violet-500 focus:ring-2 focus:ring-violet-500/25 transition-all"
                />
              </div>

              {/* Payer dropdown */}
              <select
                value={expForm.paidById}
                onChange={(e) => setExpForm({ ...expForm, paidById: e.target.value })}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5
                           text-sm text-zinc-100 outline-none cursor-pointer
                           focus:border-violet-500 focus:ring-2 focus:ring-violet-500/25 transition-all"
              >
                <option value="">Who paid?</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>

            <div className="flex justify-end">
              <Btn
                onClick={addExpense}
                disabled={loading || !expForm.description.trim() || !expForm.amount || !expForm.paidById}
              >
                Record Expense
              </Btn>
            </div>
          </div>

          {/* Expense list */}
          {expenses.length > 0 && (
            <>
              <Divider />
              <p className="text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-3">
                All Expenses
              </p>
              <ul className="space-y-2">
                {expenses.map((exp) => (
                  <li
                    key={exp.id}
                    className="flex items-center gap-3 bg-zinc-800/60 rounded-xl px-4 py-3
                               border-l-4 border-violet-600"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-zinc-200 truncate">{exp.description}</p>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        Paid by{' '}
                        <span className="text-violet-400 font-semibold">{exp.paidBy?.name ?? '—'}</span>
                      </p>
                    </div>
                    <span className="text-sm font-bold text-violet-300 shrink-0">
                      {fmt(exp.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>

        {/* ── Card 3: Settlements ─────────────────────────────────────────── */}
        <Card>
          <SectionHeading step="3" label="Settlements" />

          {!settlements || settlements.settlements.length === 0 ? (
            <EmptyNote>Add roommates and expenses to see settlements</EmptyNote>
          ) : (
            <>
              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="bg-zinc-800 rounded-xl p-4 text-center border border-zinc-700">
                  <p className="text-xs text-zinc-500 mb-1 font-medium">Total Spent</p>
                  <p className="text-xl font-black text-white">{fmt(settlements.totalExpense)}</p>
                </div>
                <div className="bg-violet-600/10 rounded-xl p-4 text-center border border-violet-600/30">
                  <p className="text-xs text-violet-400 mb-1 font-medium">Per Person</p>
                  <p className="text-xl font-black text-violet-300">{fmt(settlements.perPersonShare)}</p>
                </div>
              </div>

              {/* Person rows */}
              <ul className="space-y-3">
                {settlements.settlements
                  .slice()
                  .sort((a, b) => b.balance - a.balance)
                  .map((s) => {
                    const isPositive = s.balance >= 0
                    return (
                      <li
                        key={s.userId}
                        className={`rounded-xl px-4 py-4 border ${
                          isPositive
                            ? 'bg-emerald-950/40 border-emerald-800/50'
                            : 'bg-red-950/40 border-red-800/50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Avatar name={s.name} />
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-zinc-200">{s.name}</p>
                            <p className="text-xs text-zinc-500 mt-0.5">
                              Paid {fmt(s.paid)} · Share {fmt(s.share)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className={`text-base font-black ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                              {isPositive ? '+' : ''}{fmt(s.balance)}
                            </p>
                            <p className={`text-xs font-medium ${isPositive ? 'text-emerald-600' : 'text-red-600'}`}>
                              {isPositive ? 'gets back' : 'owes'}
                            </p>
                          </div>
                        </div>
                      </li>
                    )
                  })}
              </ul>
            </>
          )}
        </Card>

      </div>
    </div>
  )
}
