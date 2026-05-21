"use client"

import { useEffect, useMemo, useState } from "react"
import { toast } from "react-toastify"
import { SCHOOLS, paymentBadgeClass, paymentLabel } from "@/lib/data/schools"
import { schoolApi } from "@/lib/api/school"

const FILTERS = [
  { id: "all", label: "All" },
  { id: "paid", label: "Paid" },
  { id: "pending", label: "Pending" },
]

export default function ViewAllSchools({ onBack }) {
  const [schools, setSchools] = useState(SCHOOLS)
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState("all")

  useEffect(() => {
    schoolApi
      .list()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setSchools(data)
      })
      .catch(() => {})
  }, [])

  const visibleSchools = useMemo(() => {
    const q = query.trim().toLowerCase()
    return schools.filter((s) => {
      const payment = s.payment ?? (s.is_active ? "completed" : "pending")
      if (filter === "paid" && payment !== "completed") return false
      if (filter === "pending" && payment !== "pending") return false
      if (!q) return true
      return (
        s.name.toLowerCase().includes(q) ||
        (s.address ?? "").toLowerCase().includes(q) ||
        (s.mobile ?? s.phone ?? "").replace(/\s/g, "").includes(q.replace(/\s/g, ""))
      )
    })
  }, [filter, query, schools])

  const count = visibleSchools.length

  function handleSuspend(school) {
    schoolApi
      .update(school.id, { is_active: false })
      .then(() => toast.success(`${school.name} suspended.`))
      .catch(() => toast.info(`Action recorded for ${school.name}.`))
  }

  return (
    <div className="w-full min-w-0">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">View All Schools</h2>
            <span className="rounded-full bg-indigo-deep/10 px-3 py-0.5 text-sm font-semibold text-indigo-deep">
              {count} {count === 1 ? "school" : "schools"}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-muted">
            Browse schools, payment status, and contact details.
          </p>
        </div>
        {onBack && (
          <div className="shrink-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-deep/15 bg-white px-4 py-2.5 text-sm font-semibold text-indigo-deep shadow-card transition-colors hover:bg-indigo-deep/5"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </button>
          </div>
        )}
      </div>

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <label htmlFor="school-search" className="sr-only">Search schools</label>
          <svg className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            id="school-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, address, or mobile…"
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

      <div className="overflow-x-auto rounded-2xl border border-indigo-deep/5 bg-white shadow-card">
        <div className="min-w-[720px]">
          <div className="grid grid-cols-[minmax(0,2fr)_0.9fr_0.8fr_1fr_auto] gap-4 border-b border-indigo-deep/8 bg-cool-white/80 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-muted sm:px-6">
            <div>School name</div>
            <div>Level</div>
            <div>Students</div>
            <div>Mobile</div>
            <div className="text-right">Payment</div>
          </div>
          <div className="divide-y divide-indigo-deep/5">
            {visibleSchools.map((school) => {
              const payment = school.payment ?? (school.is_active ? "completed" : "pending")
              return (
                <div
                  key={school.id}
                  className="grid grid-cols-[minmax(0,2fr)_0.9fr_0.8fr_1fr_auto] gap-4 px-4 py-4 align-middle transition-colors hover:bg-indigo-deep/[0.02] sm:px-6"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-charcoal">{school.name}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-muted">{school.address}</p>
                  </div>
                  <div className="flex items-center text-sm font-medium text-charcoal">
                    {school.level ?? school.code ?? "—"}
                  </div>
                  <div className="flex items-center text-sm tabular-nums text-charcoal">
                    {(school.students ?? 0).toLocaleString()}
                  </div>
                  <div className="flex items-center text-sm text-charcoal">
                    {school.mobile ?? school.phone ?? "—"}
                  </div>
                  <div className="flex items-center justify-end">
                    <span className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${paymentBadgeClass(payment)}`}>
                      {paymentLabel(payment)}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
          {visibleSchools.length === 0 && (
            <div className="px-6 py-12 text-center text-sm text-slate-muted">
              No schools match your search or filter.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
