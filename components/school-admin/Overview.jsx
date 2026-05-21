"use client"

import { useEffect, useState } from "react"
import StatCard from "@/components/ui/StatCard"
import Badge, { statusBadge } from "@/components/ui/Badge"
import { classroomApi } from "@/lib/api/classroom"
import { useAuthContext } from "@/lib/context/AuthContext"

const MOCK_RECENT = [
  { id: 1, name: "Priya Sharma", type: "student", action: "Completed Quiz: Chapter 5 Maths", time: "2 min ago" },
  { id: 2, name: "Mr. Ramesh Kumar", type: "teacher", action: "Created Quiz: Science Ch.8", time: "15 min ago" },
  { id: 3, name: "Aarav Gupta", type: "student", action: "Submitted Assignment: History Essay", time: "1 hr ago" },
  { id: 4, name: "Ms. Deepa Nair", type: "teacher", action: "Generated AI Quiz: Physics Optics", time: "2 hr ago" },
]

export default function SchoolAdminOverview({ onNavigate }) {
  const { user } = useAuthContext()

  return (
    <div className="w-full min-w-0">
      <header className="dashboard-fade-in mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">School Dashboard</h2>
        <p className="mt-1 text-sm text-slate-muted">Overview of your institution — staff, students and classrooms</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Teachers" value={42} subtext="+3 this month" accent="from-indigo-deep to-indigo-mid" glow="shadow-[0_8px_24px_rgba(37,32,100,0.18)]" delay={0} onClick={() => onNavigate("teachers")} icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />} />
        <StatCard label="Total Students" value={1240} subtext="+28 this month" accent="from-aqua to-aqua-light" glow="shadow-glow-aqua" delay={80} onClick={() => onNavigate("students")} icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />} />
        <StatCard label="Classrooms" value={32} subtext="Active this term" accent="from-indigo-deep to-aqua" glow="shadow-[0_8px_24px_rgba(44,194,202,0.2)]" delay={160} onClick={() => onNavigate("classrooms")} icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />} />
        <StatCard label="Active Quizzes" value={18} subtext="Across all classrooms" accent="from-charcoal to-indigo-deep" glow="shadow-[0_8px_24px_rgba(21,20,20,0.15)]" delay={240} icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />} />
      </div>

      <div className="mt-6 dashboard-fade-in rounded-2xl border border-indigo-deep/5 bg-white p-5 shadow-card sm:p-6">
        <h3 className="text-lg font-semibold text-charcoal">Recent Activity</h3>
        <p className="mt-1 text-sm text-slate-muted">Latest actions from your staff and students</p>
        <div className="mt-4 space-y-3">
          {MOCK_RECENT.map((a) => (
            <div key={a.id} className="flex items-start gap-3 rounded-xl border border-indigo-deep/5 px-4 py-3">
              <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${a.type === "teacher" ? "bg-indigo-deep" : "bg-aqua"}`}>
                {a.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-charcoal">{a.name}</p>
                <p className="text-sm text-slate-muted">{a.action}</p>
              </div>
              <span className="shrink-0 text-xs text-slate-muted">{a.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
