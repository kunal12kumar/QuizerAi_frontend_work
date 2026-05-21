"use client"

import { useMemo, useState } from "react"
import { toast } from "react-toastify"
import { SCHOOLS, formatCurrency, formatDate, paymentBadgeClass, paymentLabel } from "@/lib/data/schools"

const FILTERS = [
  { id: "all", label: "All" },
  { id: "completed", label: "Paid" },
  { id: "pending", label: "Pending" },
]

function StatCard({ label, value, subtext, accent, glow, icon }) {
  return (
    <article className="dashboard-fade-in relative overflow-hidden rounded-2xl border border-indigo-deep/5 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-soft sm:p-6">
      <div className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${accent} opacity-10`} aria-hidden />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-muted">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">{value}</p>
          <p className="mt-2 text-xs font-medium text-aqua">{subtext}</p>
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${accent} text-white ${glow}`}>
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">{icon}</svg>
        </div>
      </div>
    </article>
  )
}

export default function PaymentStatus() {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState("all")

  const summary = useMemo(() => {
    const completed = SCHOOLS.filter((s) => s.payment === "completed")
    const pending = SCHOOLS.filter((s) => s.payment === "pending")
    const collected = completed.reduce((sum, s) => sum + s.amount, 0)
    const outstanding = pending.reduce((sum, s) => sum + s.amount, 0)
    const rate = Math.round((completed.length / SCHOOLS.length) * 100)
    return { completed, pending, collected, outstanding, rate }
  }, [])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return SCHOOLS.filter((s) => {
      if (filter !== "all" && s.payment !== filter) return false
      if (!q) return true
      return (
        s.name.toLowerCase().includes(q) ||
        s.mobile.replace(/\s/g, "").includes(q.replace(/\s/g, "")) ||
        (s.transactionId && s.transactionId.toLowerCase().includes(q))
      )
    })
  }, [filter, query])

  function handleReminder(school) {
    toast.info(`Payment reminder sent to ${school.name}!`)
  }

  return (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-col">
      <div className="shrink-0 space-y-6">
        <header className="dashboard-fade-in">
          <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
            Check Payment Status
          </h2>
          <p className="mt-1 text-sm text-slate-muted">
            Track school payments, pending dues, and transaction history
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total Collected"
            value={formatCurrency(summary.collected)}
            subtext={`${summary.completed.length} schools paid`}
            accent="from-aqua to-aqua-light"
            glow="shadow-glow-aqua"
            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />}
          />
          <StatCard
            label="Outstanding"
            value={formatCurrency(summary.outstanding)}
            subtext={`${summary.pending.length} payments pending`}
            accent="from-indigo-deep to-indigo-mid"
            glow="shadow-[0_8px_24px_rgba(37,32,100,0.18)]"
            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />}
          />
          <StatCard
            label="Payment Completed"
            value={summary.completed.length}
            subtext={`${summary.rate}% collection rate`}
            accent="from-indigo-deep to-indigo-mid"
            glow="shadow-[0_8px_24px_rgba(37,32,100,0.18)]"
            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />}
          />
          <StatCard
            label="Payment Pending"
            value={summary.pending.length}
            subtext="Awaiting confirmation"
            accent="from-charcoal to-indigo-deep"
            glow="shadow-[0_8px_24px_rgba(21,20,20,0.15)]"
            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />}
          />
        </div>

        <div className="dashboard-fade-in flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <label htmlFor="payment-search" className="sr-only">Search payments</label>
            <svg className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              id="payment-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search school, mobile, or transaction ID…"
              className="w-full rounded-xl border border-indigo-deep/10 bg-white py-2.5 pl-10 pr-4 text-sm text-charcoal shadow-card placeholder:text-slate-muted/80 focus:border-indigo-deep/30 focus:outline-none focus:ring-2 focus:ring-indigo-deep/20"
            />
          </div>
          <div className="flex w-full flex-wrap gap-2 rounded-xl bg-cool-white p-1 ring-1 ring-indigo-deep/10 lg:w-auto">
            {FILTERS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 sm:flex-none ${
                  filter === tab.id
                    ? "bg-indigo-deep text-white shadow-soft"
                    : "text-charcoal/70 hover:text-indigo-deep"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        className="dashboard-fade-in mt-6 min-h-0 flex-1 overflow-auto rounded-2xl border border-indigo-deep/5 bg-white shadow-card"
        aria-label="School payments table"
      >
        <div className="min-w-[880px]">
          <div className="sticky top-0 z-10 grid grid-cols-[minmax(0,1.5fr)_0.9fr_0.8fr_0.8fr_1fr_0.7fr_auto] gap-4 border-b border-indigo-deep/8 bg-cool-white/95 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-muted backdrop-blur-sm sm:px-6">
            <div>School</div>
            <div>Amount</div>
            <div>Due date</div>
            <div>Paid date</div>
            <div>Transaction ID</div>
            <div>Status</div>
            <div className="text-right">Action</div>
          </div>
          <div className="divide-y divide-indigo-deep/5">
            {visible.map((school) => (
              <div
                key={school.id}
                className="grid grid-cols-[minmax(0,1.5fr)_0.9fr_0.8fr_0.8fr_1fr_0.7fr_auto] gap-4 px-4 py-4 align-middle transition-colors hover:bg-indigo-deep/[0.02] sm:px-6"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-charcoal">{school.name}</p>
                  <p className="mt-0.5 text-xs text-slate-muted">{school.mobile}</p>
                </div>
                <div className="flex items-center text-sm font-semibold text-charcoal">
                  {formatCurrency(school.amount)}
                </div>
                <div className="flex items-center text-sm text-charcoal">{formatDate(school.dueDate)}</div>
                <div className="flex items-center text-sm text-charcoal">{formatDate(school.paidDate)}</div>
                <div className="flex items-center text-sm text-slate-muted">
                  {school.transactionId || "—"}
                </div>
                <div className="flex items-center">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${paymentBadgeClass(school.payment)}`}>
                    {paymentLabel(school.payment)}
                  </span>
                </div>
                <div className="flex items-center justify-end">
                  {school.payment === "pending" ? (
                    <button
                      type="button"
                      onClick={() => handleReminder(school)}
                      className="rounded-lg bg-indigo-deep/10 px-3 py-1.5 text-xs font-semibold text-indigo-deep transition hover:bg-indigo-deep hover:text-white"
                    >
                      Send reminder
                    </button>
                  ) : (
                    <span className="text-xs font-medium text-slate-muted">Verified</span>
                  )}
                </div>
              </div>
            ))}
          </div>
          {visible.length === 0 && (
            <div className="px-6 py-12 text-center text-sm text-slate-muted">
              No payments match your search or filter.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
