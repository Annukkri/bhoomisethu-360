import { useEffect, useMemo, useState } from 'react'
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Scale,
  Plus,
  X,
  Loader2,
  AlertTriangle,
  CheckCircle,
  ArrowDownCircle,
  ArrowUpCircle,
  Landmark,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

const FORM_EMPTY = { type: 'expense', category: '', amount: '', note: '' }

const PM_KISAN_URL = 'https://pmkisan.gov.in'
const PMFBY_URL = 'https://pmfby.gov.in'

function formatINR(value) {
  return Number(value || 0).toLocaleString('en-IN')
}

export default function FinanceTab({ t }) {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState(FORM_EMPTY)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState(false)
  const [success, setSuccess] = useState(false)

  async function loadRecords() {
    setLoading(true)
    setError(false)
    const { data, error } = await supabase
      .from('finance_records')
      .select('*')
      .order('record_date', { ascending: false })
      .order('created_at', { ascending: false })

    if (error) {
      setError(true)
    } else {
      setRecords(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    loadRecords()
  }, [])

  const totals = useMemo(() => {
    let income = 0
    let expense = 0
    for (const r of records) {
      if (r.type === 'income') income += Number(r.amount)
      else expense += Number(r.amount)
    }
    return { income, expense, net: income - expense }
  }, [records])

  const expenseByCategory = useMemo(() => {
    const byCat = new Map()
    for (const r of records) {
      if (r.type !== 'expense') continue
      const key = r.category || 'Other'
      byCat.set(key, (byCat.get(key) || 0) + Number(r.amount))
    }
    return [...byCat.entries()]
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)
  }, [records])

  const maxCategoryAmount = expenseByCategory.length > 0 ? expenseByCategory[0].amount : 0

  const recent = useMemo(() => records.slice(0, 10), [records])

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    setFormError(false)
    const { data, error } = await supabase
      .from('finance_records')
      .insert({
        type: form.type,
        category: form.category.trim(),
        amount: Number(form.amount),
        note: form.note.trim() || null,
      })
      .select()
      .single()

    if (error || !data) {
      setFormError(true)
      setSubmitting(false)
      return
    }

    setRecords((prev) =>
      [data, ...prev].sort((a, b) => {
        if (a.record_date !== b.record_date) return a.record_date < b.record_date ? 1 : -1
        return 0
      })
    )
    setSubmitting(false)
    setForm(FORM_EMPTY)
    setFormOpen(false)
    setSuccess(true)
    setTimeout(() => setSuccess(false), 3000)
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-6 text-brand-700">
        <Loader2 className="w-8 h-8 animate-spin mb-3" />
        <p className="text-sm">{t.finance.loading}</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-6 text-center">
        <AlertTriangle className="w-10 h-10 text-earth-500 mb-3" />
        <p className="text-sm text-brand-800 mb-4">{t.finance.error}</p>
        <button
          onClick={loadRecords}
          className="px-5 py-2.5 rounded-xl bg-brand-600 text-white font-semibold text-sm active:scale-95 transition"
        >
          {t.common.retry}
        </button>
      </div>
    )
  }

  const netPositive = totals.net > 0
  const netZero = totals.net === 0

  return (
    <div className="px-4 py-4 pb-28">
      {/* Success banner */}
      {success && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-4 py-3 rounded-xl bg-brand-600 text-white text-sm font-semibold shadow-lg shadow-brand-600/30 animate-[fadeIn_0.2s_ease-out]">
          <CheckCircle className="w-4 h-4" />
          {t.finance.success}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-11 h-11 rounded-2xl bg-brand-100 flex items-center justify-center text-brand-600">
          <Wallet className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-brand-900 leading-tight">{t.finance.title}</h2>
          <p className="text-xs text-brand-800/60">{t.finance.subtitle}</p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-2.5 mb-4">
        <div className="rounded-2xl bg-white border border-brand-100 p-3 shadow-sm">
          <ArrowUpCircle className="w-4.5 h-4.5 text-brand-600 mb-2" />
          <p className="text-[10px] font-semibold text-brand-800/60 leading-tight mb-1">{t.finance.totalIncome}</p>
          <p className="flex items-baseline text-sm font-bold text-brand-700 leading-tight">
            <span className="text-[11px] mr-0.5">₹</span>
            {formatINR(totals.income)}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-brand-100 p-3 shadow-sm">
          <ArrowDownCircle className="w-4.5 h-4.5 text-earth-600 mb-2" />
          <p className="text-[10px] font-semibold text-brand-800/60 leading-tight mb-1">{t.finance.totalExpense}</p>
          <p className="flex items-baseline text-sm font-bold text-earth-700 leading-tight">
            <span className="text-[11px] mr-0.5">₹</span>
            {formatINR(totals.expense)}
          </p>
        </div>
        <div
          className={`rounded-2xl p-3 shadow-sm border ${
            netZero
              ? 'bg-white border-brand-100'
              : netPositive
                ? 'bg-brand-600 border-brand-700'
                : 'bg-earth-600 border-earth-700'
          }`}
        >
          {netZero ? (
            <Scale className="w-4.5 h-4.5 text-brand-600 mb-2" />
          ) : netPositive ? (
            <TrendingUp className="w-4.5 h-4.5 text-white mb-2" />
          ) : (
            <TrendingDown className="w-4.5 h-4.5 text-white mb-2" />
          )}
          <p
            className={`text-[10px] font-semibold leading-tight mb-1 ${
              netZero ? 'text-brand-800/60' : 'text-white/80'
            }`}
          >
            {netZero ? t.finance.balanced : netPositive ? t.finance.profit : t.finance.loss}
          </p>
          <p
            className={`flex items-baseline text-sm font-bold leading-tight ${
              netZero ? 'text-brand-900' : 'text-white'
            }`}
          >
            <span className="text-[11px] mr-0.5">₹</span>
            {formatINR(Math.abs(totals.net))}
          </p>
        </div>
      </div>

      {/* Expense by category bar chart */}
      <section className="rounded-2xl bg-white border border-brand-100 p-4 shadow-sm mb-4">
        <h3 className="text-sm font-semibold text-brand-900 mb-3">{t.finance.expenseByCategory}</h3>
        {expenseByCategory.length === 0 ? (
          <p className="text-xs text-brand-800/60 py-4 text-center">{t.finance.noExpenses}</p>
        ) : (
          <div className="space-y-3">
            {expenseByCategory.map(({ category, amount }) => (
              <div key={category}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-brand-800">{category}</span>
                  <span className="font-semibold text-brand-800/70">₹{formatINR(amount)}</span>
                </div>
                <div className="h-2.5 rounded-full bg-brand-50 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-earth-500 transition-all duration-500"
                    style={{ width: `${Math.max((amount / maxCategoryAmount) * 100, 4)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent entries */}
      <section className="mb-4">
        <h3 className="text-sm font-semibold text-brand-900 mb-2.5 px-1">{t.finance.recentEntries}</h3>
        {recent.length === 0 ? (
          <div className="rounded-2xl bg-white border border-brand-100 p-6 text-center">
            <Wallet className="w-8 h-8 text-brand-300 mx-auto mb-2" />
            <p className="text-sm text-brand-800/60">{t.finance.noEntries}</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {recent.map((r) => {
              const isIncome = r.type === 'income'
              return (
                <div
                  key={r.id}
                  className="flex items-center gap-3 rounded-2xl bg-white border border-brand-100 p-3.5 shadow-sm"
                >
                  <span
                    className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${
                      isIncome ? 'bg-brand-50 text-brand-600' : 'bg-earth-50 text-earth-600'
                    }`}
                  >
                    {isIncome ? <ArrowUpCircle className="w-5 h-5" /> : <ArrowDownCircle className="w-5 h-5" />}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-brand-900 truncate">{r.category}</p>
                    <p className="text-[11px] text-brand-800/60 truncate">
                      {r.record_date}
                      {r.note ? ` · ${r.note}` : ''}
                    </p>
                  </div>
                  <p
                    className={`shrink-0 flex items-baseline text-sm font-bold ${
                      isIncome ? 'text-brand-700' : 'text-earth-700'
                    }`}
                  >
                    {isIncome ? '+' : '−'}
                    <span className="text-[11px] mx-0.5">₹</span>
                    {formatINR(r.amount)}
                  </p>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Government schemes */}
      <section>
        <h3 className="text-sm font-semibold text-brand-900 mb-2.5 px-1">{t.finance.schemes}</h3>
        <div className="space-y-3">
          <a
            href={PM_KISAN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-2xl bg-white border border-brand-100 p-4 shadow-sm hover:shadow-md hover:border-brand-200 active:scale-[0.99] transition"
          >
            <div className="flex items-start gap-3">
              <span className="shrink-0 w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600">
                <Landmark className="w-5 h-5" />
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-brand-900">{t.finance.pmKisanTitle}</p>
                  <ExternalLink className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                </div>
                <p className="text-xs text-brand-800/70 leading-relaxed mt-0.5">{t.finance.pmKisanDesc}</p>
                <span className="inline-block mt-2 text-[11px] font-semibold text-brand-600 hover:text-brand-700 underline underline-offset-2">
                  {t.finance.learnMore}
                </span>
              </div>
            </div>
          </a>
          <a
            href={PMFBY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-2xl bg-white border border-brand-100 p-4 shadow-sm hover:shadow-md hover:border-brand-200 active:scale-[0.99] transition"
          >
            <div className="flex items-start gap-3">
              <span className="shrink-0 w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-brand-900">{t.finance.pmfbyTitle}</p>
                  <ExternalLink className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                </div>
                <p className="text-xs text-brand-800/70 leading-relaxed mt-0.5">{t.finance.pmfbyDesc}</p>
                <span className="inline-block mt-2 text-[11px] font-semibold text-brand-600 hover:text-brand-700 underline underline-offset-2">
                  {t.finance.learnMore}
                </span>
              </div>
            </div>
          </a>
        </div>
      </section>

      {/* Floating add button */}
      <button
        onClick={() => setFormOpen(true)}
        className="fixed bottom-24 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[calc(28rem-2rem)] flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-brand-600 text-white font-bold text-sm shadow-lg shadow-brand-600/30 hover:bg-brand-700 active:scale-[0.98] transition z-30"
      >
        <Plus className="w-5 h-5" />
        {t.finance.addEntry}
      </button>

      {/* Add entry form modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-brand-900/50 backdrop-blur-sm animate-[fadeIn_0.15s_ease-out]"
          onClick={() => !submitting && setFormOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl bg-white p-5 pb-8 shadow-2xl animate-[slideUp_0.25s_ease-out]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-brand-900">{t.finance.newEntry}</h3>
              <button
                onClick={() => !submitting && setFormOpen(false)}
                className="w-9 h-9 rounded-xl bg-brand-50 flex items-center justify-center text-brand-700 hover:bg-brand-100 active:scale-95 transition"
                aria-label="Close"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Type toggle */}
              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-brand-50 p-1.5 border border-brand-100">
                {['expense', 'income'].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setForm({ ...form, type })}
                    className={`py-2.5 rounded-xl text-sm font-semibold transition ${
                      form.type === type
                        ? type === 'income'
                          ? 'bg-brand-600 text-white shadow'
                          : 'bg-earth-600 text-white shadow'
                        : 'text-brand-800/70 hover:text-brand-900'
                    }`}
                  >
                    {type === 'income' ? t.finance.income : t.finance.expense}
                  </button>
                ))}
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-800 mb-1.5">{t.finance.category}</label>
                <input
                  type="text"
                  required
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder={t.finance.categoryPlaceholder}
                  className="w-full px-4 py-3 rounded-2xl bg-brand-50 border border-brand-100 text-sm text-brand-900 placeholder:text-brand-800/40 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-brand-400 transition"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-800 mb-1.5">{t.finance.amount}</label>
                <input
                  type="number"
                  required
                  min="0.01"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl bg-brand-50 border border-brand-100 text-sm text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-brand-400 transition"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-800 mb-1.5">{t.finance.note}</label>
                <input
                  type="text"
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl bg-brand-50 border border-brand-100 text-sm text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-brand-400 transition"
                />
              </div>
              {formError && <p className="text-xs font-medium text-red-600">{t.finance.saveError}</p>}
              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  disabled={submitting}
                  className="flex-1 py-3 rounded-2xl bg-brand-50 text-brand-800 text-sm font-semibold hover:bg-brand-100 active:scale-[0.98] transition disabled:opacity-50"
                >
                  {t.finance.cancel}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 active:scale-[0.98] transition disabled:opacity-50"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {submitting ? t.finance.submitting : t.finance.submit}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
