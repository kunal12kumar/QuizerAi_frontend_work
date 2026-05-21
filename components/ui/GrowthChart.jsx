"use client"

import { useMemo, useState } from "react"
import FilterTabs from "./FilterTabs"

const periods = [
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
]

export default function GrowthChart({ title, subtitle, data }) {
  const [period, setPeriod] = useState("weekly")
  const [hoveredIndex, setHoveredIndex] = useState(null)

  const { labels, values } = data[period]

  const chart = useMemo(() => {
    const width = 1000
    const height = 260
    const padX = 24
    const padY = 28
    const max = Math.max(...values) * 1.15
    const step = (width - padX * 2) / (values.length - 1)

    const points = values.map((v, i) => ({
      x: padX + i * step,
      y: height - padY - (v / max) * (height - padY * 2),
      value: v,
      label: labels[i],
    }))

    const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ")
    const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padY} L ${points[0].x} ${height - padY} Z`

    return { width, height, padY, points, linePath, areaPath }
  }, [labels, values])

  const total = values.reduce((a, b) => a + b, 0)
  const peak = Math.max(...values)

  return (
    <div className="dashboard-fade-in rounded-2xl border border-indigo-deep/5 bg-white p-5 shadow-card sm:p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-charcoal">{title}</h3>
          <p className="mt-1 text-sm text-slate-muted">
            {total} new · peak {peak} per {period === "daily" ? "day" : period === "weekly" ? "week" : "month"}
          </p>
          {subtitle && <p className="mt-1 text-xs text-slate-muted">{subtitle}</p>}
        </div>
        <FilterTabs tabs={periods} active={period} onChange={setPeriod} />
      </div>

      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${chart.width} ${chart.height}`}
          className="h-[220px] w-full transition-opacity duration-300 sm:h-[280px]"
          role="img"
          aria-label={title}
        >
          <defs>
            <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2cc2ca" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#2cc2ca" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="lg" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#252064" />
              <stop offset="100%" stopColor="#2cc2ca" />
            </linearGradient>
          </defs>
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const y = chart.height - chart.padY - t * (chart.height - chart.padY * 2)
            return (
              <line key={t} x1={24} y1={y} x2={chart.width - 24} y2={y} stroke="rgba(30,27,75,0.06)" strokeDasharray="4 4" />
            )
          })}
          <path d={chart.areaPath} fill="url(#cg)" />
          <path d={chart.linePath} fill="none" stroke="url(#lg)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {chart.points.map((p, i) => (
            <g key={labels[i]}>
              <circle
                cx={p.x} cy={p.y}
                r={hoveredIndex === i ? 8 : 5}
                fill={hoveredIndex === i ? "#2cc2ca" : "#252064"}
                stroke="white" strokeWidth="2"
                className="cursor-pointer transition-all duration-200"
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
              />
              <text x={p.x} y={chart.height - 8} textAnchor="middle" className="fill-slate-muted text-[10px] font-medium">
                {p.label}
              </text>
            </g>
          ))}
        </svg>
        {hoveredIndex !== null && (
          <div
            className="pointer-events-none absolute top-4 rounded-xl border border-indigo-deep/10 bg-white px-3 py-2 text-center shadow-card"
            style={{ left: `${(hoveredIndex / (values.length - 1)) * 85 + 7}%`, transform: "translateX(-50%)" }}
          >
            <p className="text-xs text-slate-muted">{labels[hoveredIndex]}</p>
            <p className="text-lg font-bold text-indigo-deep">{values[hoveredIndex]}</p>
          </div>
        )}
      </div>
    </div>
  )
}
