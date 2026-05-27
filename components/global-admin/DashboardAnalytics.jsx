"use client"

import { useEffect, useMemo, useState } from "react"
import { schoolApi } from "@/lib/api/school"

// ── Static card config (icons & styling only — values come from the API) ─────
const STAT_CONFIG = [
  {
    id: "total",
    label: "Total Institutions",
    getVal:    (s) => s.total,
    getChange: (s) => `${s.active} active`,
    iconPath:  "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
    accent: "from-indigo-deep to-indigo-mid",
    glow:   "shadow-[0_8px_24px_rgba(37,32,100,0.18)]",
    clickable: true,
  },
  {
    id: "approved",
    label: "Approved & Active",
    getVal:    (s) => s.approved,
    getChange: (s) => {
      const pct = s.total > 0 ? Math.round((s.approved / s.total) * 100) : 0
      return `${pct}% of total`
    },
    iconPath: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
    accent: "from-aqua to-aqua-light",
    glow:   "shadow-glow-aqua",
    clickable: false,
  },
  {
    id: "pending",
    label: "Pending Verification",
    getVal:    (s) => s.pending_verification + s.under_review,
    getChange: (s) => {
      const pend  = s.pending_verification + s.under_review
      const pct   = s.total > 0 ? Math.round((pend / s.total) * 100) : 0
      return `${pct}% awaiting review`
    },
    iconPath: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
    accent: "from-indigo-deep to-indigo-mid",
    glow:   "shadow-[0_8px_24px_rgba(37,32,100,0.2)]",
    clickable: false,
  },
]

const EMPTY_STATS = {
  total: 0, active: 0, pending_verification: 0,
  under_review: 0, approved: 0, rejected: 0, suspended: 0,
}

const growthData = {
  daily: {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    values: [4, 7, 5, 9, 11, 6, 8],
  },
  weekly: {
    labels: ["W1", "W2", "W3", "W4", "W5", "W6"],
    values: [18, 24, 21, 32, 28, 35],
  },
  monthly: {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    values: [42, 58, 65, 78, 92, 108],
  },
}

const periods = [
  { id: "daily",   label: "Daily" },
  { id: "weekly",  label: "Weekly" },
  { id: "monthly", label: "Monthly" },
]

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ cfg, value, change, index, onCardClick, loading }) {
  const baseClass =
    "dashboard-fade-in group relative overflow-hidden rounded-2xl border border-indigo-deep/5 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-soft sm:p-6"

  const inner = (
    <>
      <div
        className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${cfg.accent} opacity-10 transition-opacity group-hover:opacity-20`}
        aria-hidden
      />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-muted">{cfg.label}</p>
          {loading ? (
            <div className="mt-2 h-9 w-20 animate-pulse rounded-lg bg-indigo-deep/8" />
          ) : (
            <p className="mt-2 text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
              {value.toLocaleString()}
            </p>
          )}
          <p className="mt-2 text-xs font-medium text-aqua">{change}</p>
        </div>
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${cfg.accent} text-white ${cfg.glow} transition-transform group-hover:scale-105`}
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={cfg.iconPath} />
          </svg>
        </div>
      </div>
    </>
  )

  if (onCardClick) {
    return (
      <button
        type="button"
        onClick={onCardClick}
        aria-label={`${cfg.label} — view all institutions`}
        title="View all institutions"
        className={`${baseClass} w-full cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-deep/30 focus-visible:ring-offset-2`}
        style={{ animationDelay: `${index * 80}ms` }}
      >
        {inner}
      </button>
    )
  }

  return (
    <article className={baseClass} style={{ animationDelay: `${index * 80}ms` }}>
      {inner}
    </article>
  )
}

// ── Growth chart (static seed data until a time-series endpoint is added) ─────
function GrowthChart({ period, onPeriodChange }) {
  const [hoveredIndex, setHoveredIndex] = useState(null)
  const { labels, values } = growthData[period]

  const chart = useMemo(() => {
    const width = 1000
    const height = 260
    const padX = 24
    const padY = 28
    const max  = Math.max(...values) * 1.15
    const step = (width - padX * 2) / (values.length - 1)

    const points = values.map((v, i) => ({
      x: padX + i * step,
      y: height - padY - (v / max) * (height - padY * 2),
      value: v,
      label: labels[i],
    }))

    const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ")
    const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padY} L ${points[0].x} ${height - padY} Z`

    return { width, height, padY, points, linePath, areaPath, max }
  }, [labels, values])

  const total = values.reduce((a, b) => a + b, 0)
  const peak  = Math.max(...values)

  return (
    <div
      className="dashboard-fade-in rounded-2xl border border-indigo-deep/5 bg-white p-5 shadow-card sm:p-6"
      style={{ animationDelay: "240ms" }}
    >
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-charcoal">Registration Growth</h3>
          <p className="mt-1 text-sm text-slate-muted">
            {total} new registrations · peak {peak} per{" "}
            {period === "daily" ? "day" : period === "weekly" ? "week" : "month"}
          </p>
        </div>
        <div className="flex rounded-xl bg-cool-white p-1 ring-1 ring-indigo-deep/10">
          {periods.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onPeriodChange(p.id)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
                period === p.id
                  ? "bg-indigo-deep text-white shadow-soft"
                  : "text-charcoal/70 hover:text-indigo-deep"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${chart.width} ${chart.height}`}
          className="h-[220px] w-full transition-opacity duration-300 sm:h-[280px]"
          role="img"
          aria-label="Registration growth chart"
        >
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#2cc2ca" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#2cc2ca" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%"   stopColor="#252064" />
              <stop offset="100%" stopColor="#2cc2ca" />
            </linearGradient>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const y = chart.height - chart.padY - t * (chart.height - chart.padY * 2)
            return (
              <line
                key={t}
                x1={24} y1={y}
                x2={chart.width - 24} y2={y}
                stroke="rgba(30,27,75,0.06)"
                strokeDasharray="4 4"
              />
            )
          })}

          <path d={chart.areaPath} fill="url(#chartGradient)" />
          <path
            d={chart.linePath}
            fill="none"
            stroke="url(#lineGradient)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {chart.points.map((p, i) => (
            <g key={labels[i]}>
              <circle
                cx={p.x} cy={p.y}
                r={hoveredIndex === i ? 8 : 5}
                fill={hoveredIndex === i ? "#2cc2ca" : "#252064"}
                stroke="white"
                strokeWidth="2"
                className="cursor-pointer transition-all duration-200"
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
              />
              <text
                x={p.x}
                y={chart.height - 8}
                textAnchor="middle"
                className="fill-slate-muted text-[10px] font-medium"
              >
                {p.label}
              </text>
            </g>
          ))}
        </svg>

        {hoveredIndex !== null && (
          <div
            className="pointer-events-none absolute top-4 rounded-xl border border-indigo-deep/10 bg-white px-3 py-2 text-center shadow-card transition-all duration-200"
            style={{
              left: `${(hoveredIndex / (values.length - 1)) * 85 + 7}%`,
              transform: "translateX(-50%)",
            }}
          >
            <p className="text-xs text-slate-muted">{labels[hoveredIndex]}</p>
            <p className="text-lg font-bold text-indigo-deep">{values[hoveredIndex]}</p>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Main export ───────────────────────────────────────────────────────────────
export default function DashboardAnalytics({ onViewAllSchools }) {
  const [period, setPeriod]     = useState("weekly")
  const [apiStats, setApiStats] = useState(EMPTY_STATS)
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    schoolApi
      .stats()
      .then((data) => setApiStats(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="w-full min-w-0">
      <header className="dashboard-fade-in mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">Dashboard</h2>
        <p className="mt-1 text-sm text-slate-muted">
          Overview of institution registrations and verification status
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {STAT_CONFIG.map((cfg, i) => (
          <StatCard
            key={cfg.id}
            cfg={cfg}
            value={cfg.getVal(apiStats)}
            change={cfg.getChange(apiStats)}
            index={i}
            loading={loading}
            onCardClick={cfg.clickable ? onViewAllSchools : undefined}
          />
        ))}
      </div>

      <div className="mt-6">
        <GrowthChart period={period} onPeriodChange={setPeriod} />
      </div>
    </div>
  )
}
