"use client"

import { useEffect, useState } from "react"
import { toast } from "react-toastify"
import StatCard from "@/components/ui/StatCard"
import GrowthChart from "@/components/ui/GrowthChart"
import Badge, { statusBadge } from "@/components/ui/Badge"
import { schoolApi } from "@/lib/api/school"

const chartData = {
  daily: { labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], values: [4, 7, 5, 9, 11, 6, 8] },
  weekly: { labels: ["W1", "W2", "W3", "W4", "W5", "W6"], values: [18, 24, 21, 32, 28, 35] },
  monthly: { labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], values: [42, 58, 65, 78, 92, 108] },
}

export default function GlobalAdminOverview({ onViewAllSchools }) {
  const [schools, setSchools] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    schoolApi.list()
      .then(setSchools)
      .catch(() => {
        // Use mock data if backend unavailable
        setSchools([])
      })
      .finally(() => setLoading(false))
  }, [])

  const total = schools.length || 248
  const active = schools.filter((s) => s.is_active).length || 186
  const inactive = total - active

  return (
    <div className="w-full min-w-0">
      <header className="dashboard-fade-in mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">Dashboard</h2>
        <p className="mt-1 text-sm text-slate-muted">Platform overview — institutions, payments and growth</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Total Institutions"
          value={total}
          subtext="+12 this month"
          accent="from-indigo-deep to-indigo-mid"
          glow="shadow-[0_8px_24px_rgba(37,32,100,0.18)]"
          onClick={onViewAllSchools}
          delay={0}
          icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />}
        />
        <StatCard
          label="Active & Paid"
          value={active}
          subtext={`${Math.round((active / total) * 100)}% of total`}
          accent="from-aqua to-aqua-light"
          glow="shadow-glow-aqua"
          delay={80}
          icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />}
        />
        <StatCard
          label="Pending / Inactive"
          value={inactive}
          subtext={`${Math.round((inactive / total) * 100)}% awaiting`}
          accent="from-charcoal to-indigo-deep"
          glow="shadow-[0_8px_24px_rgba(21,20,20,0.15)]"
          delay={160}
          icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />}
        />
      </div>

      <div className="mt-6">
        <GrowthChart
          title="Institution Registration Growth"
          subtitle="New schools registered on the platform"
          data={chartData}
        />
      </div>

      {schools.length > 0 && (
        <div className="mt-6 dashboard-fade-in rounded-2xl border border-indigo-deep/5 bg-white p-5 shadow-card sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-charcoal">Recent Institutions</h3>
            <button
              type="button"
              onClick={onViewAllSchools}
              className="text-sm font-medium text-indigo-deep hover:underline"
            >
              View all →
            </button>
          </div>
          <div className="space-y-3">
            {schools.slice(0, 5).map((s) => {
              const b = statusBadge(s.is_active ? "active" : "inactive")
              return (
                <div key={s.id} className="flex items-center justify-between rounded-xl border border-indigo-deep/5 px-4 py-3">
                  <div>
                    <p className="font-semibold text-charcoal">{s.name}</p>
                    <p className="text-xs text-slate-muted">{s.code} · {s.email}</p>
                  </div>
                  <Badge variant={b.variant}>{b.label}</Badge>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
