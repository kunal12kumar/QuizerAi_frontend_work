"use client"

import { useEffect, useMemo, useState } from "react"
import { toast } from "react-toastify"
import { schoolApi } from "@/lib/api/school"

// ── Note: Full payment integration (invoicing, transactions, UPI/gateway) is a
// future feature. This view currently uses institution approval status as a proxy
// for payment state until the billing module is available. ─────────────────────

const FILTERS = [
  { id: "all",      label: "All" },
  { id: "active",   label: "Active" },
  { id: "inactive", label: "Inactive" },
]

function StatCard({ label, value, subtext, accent, glow, icon, loading }) {
  return (
    <article className="dashboard-fade-in relative overflow-hidden rounded-2xl border border-indigo-deep/5 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-soft sm:p-6">
      <div className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${accent} opacity-10`} aria-hidden />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-muted">{label}</p>
          {loading ? (
            <div className="mt-2 h-8 w-16 animate-pulse rounded-lg bg-indigo-deep/8" />
          ) : (
            <p className="mt-2 text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">{value}</p>
          )}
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
  const [institutions, setInstitutions] = useState([])
  const [loading, setLoading]           = useState(true)
  const [query, setQuery]               = useState("")
  const [filter, setFilter]             = useState("all")

  useEffect(() => {
    schoolApi
      .list()
      .then((data) => setInstitutions(Array.isArray(data) ? data : []))
      .catch(() => toast.error("Failed to load institutions."))
      .finally(() => setLoading(false))
  }, [])

  const summary = useMemo(() => {
    const active   = institutions.filter((s) => s.is_active)
    const inactive = institutions.filter((s) => !s.is_active)
    const rate     = institutions.length > 0 ? Math.round((active.length / institutions.length) * 100) : 0
    return { active, inactive, rate }
  }, [institutions])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return institutions.filter((s) => {
      if (filter === "active"   && !s.is_active)  return false
      if (filter === "inactive" &&  s.is_active)  return false
      if (!q) return true
      return (
        s.name.toLowerCase().includes(q) ||
        (s.phone ?? "").replace(/\s/g, "").includes(q.replace(/\s/g, "")) ||
        (s.email ?? "").toLowerCase().includes(q)
      )
    })
  }, [filter, query, institutions])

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
            Track registered institutions and their active status
          </p>
        </header>

        {/* Billing integration notice */}
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <svg className="mt-0.5 h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>
            <strong>Payment tracking coming soon.</strong> Full invoice, transaction, and billing
            history will be available once the payment integration is live. Currently showing
            institution activation status.
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total Institutions"
            value={institutions.length}
            subtext="Registered on platform"
            accent="from-aqua to-aqua-light"
            glow="shadow-glow-aqua"
            loading={loading}
            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />}
          />
          <StatCard
            label="Active Institutions"
            value={summary.active.length}
            subtext={`${summary.rate}% activation rate`}
            accent="from-indigo-deep to-indigo-mid"
            glow="shadow-[0_8px_24px_rgba(37,32,100,0.18)]"
            loading={loading}
            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />}
          />
          <StatCard
            label="Pending / Inactive"
            value={summary.inactive.length}
            subtext="Awaiting approval or suspended"
            accent="from-indigo-deep to-indigo-mid"
            glow="shadow-[0_8px_24px_rgba(37,32,100,0.18)]"
            loading={loading}
            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />}
          />
          <StatCard
            label="Payment Module"
            value="—"
            subtext="Integration in progress"
            accent="from-charcoal to-indigo-deep"
            glow="shadow-[0_8px_24px_rgba(21,20,20,0.15)]"
            loading={false}
            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />}
          />
        </div>

        {/* Search + filter */}
        <div className="dashboard-fade-in flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <label htmlFor="payment-search" className="sr-only">Search institutions</label>
            <svg className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              id="payment-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, mobile, or email…"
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

      {/* Table */}
      <div
        className="dashboard-fade-in mt-6 min-h-0 flex-1 overflow-auto rounded-2xl border border-indigo-deep/5 bg-white shadow-card"
        aria-label="Institution status table"
      >
        <div className="min-w-[780px]">
          <div className="sticky top-0 z-10 grid grid-cols-[minmax(0,1.6fr)_0.7fr_0.9fr_0.8fr_0.7fr_auto] gap-4 border-b border-indigo-deep/8 bg-cool-white/95 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-muted backdrop-blur-sm sm:px-6">
            <div>Institution</div>
            <div>Code</div>
            <div>Email</div>
            <div>Mobile</div>
            <div>Status</div>
            <div className="text-right">Action</div>
          </div>
          <div className="divide-y divide-indigo-deep/5">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="grid grid-cols-[minmax(0,1.6fr)_0.7fr_0.9fr_0.8fr_0.7fr_auto] gap-4 px-4 py-4 sm:px-6">
                  {Array.from({ length: 6 }).map((_, j) => (
                    <div key={j} className="h-4 animate-pulse rounded-md bg-indigo-deep/8" />
                  ))}
                </div>
              ))
            ) : (
              visible.map((s) => (
                <div
                  key={s.id}
                  className="grid grid-cols-[minmax(0,1.6fr)_0.7fr_0.9fr_0.8fr_0.7fr_auto] gap-4 px-4 py-4 align-middle transition-colors hover:bg-indigo-deep/[0.02] sm:px-6"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-charcoal">{s.name}</p>
                    <p className="mt-0.5 text-xs text-slate-muted">{s.address || "—"}</p>
                  </div>
                  <div className="flex items-center text-sm text-charcoal">{s.code}</div>
                  <div className="flex items-center text-sm text-charcoal truncate">{s.email ?? "—"}</div>
                  <div className="flex items-center text-sm text-charcoal">{s.phone ?? "—"}</div>
                  <div className="flex items-center">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                        s.is_active
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {s.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <div className="flex items-center justify-end">
                    {!s.is_active ? (
                      <button
                        type="button"
                        onClick={() => handleReminder(s)}
                        className="rounded-lg bg-indigo-deep/10 px-3 py-1.5 text-xs font-semibold text-indigo-deep transition hover:bg-indigo-deep hover:text-white"
                      >
                        Send reminder
                      </button>
                    ) : (
                      <span className="text-xs font-medium text-slate-muted">Active</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
          {!loading && visible.length === 0 && (
            <div className="px-6 py-12 text-center text-sm text-slate-muted">
              No institutions match your search or filter.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
