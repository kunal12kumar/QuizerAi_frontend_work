"use client"

import StatCard from "@/components/ui/StatCard"
import Badge, { statusBadge } from "@/components/ui/Badge"

const RECENT_RESULTS = [
  { id: 1, quiz: "Chapter 5 Maths", classroom: "Class 10-A", avg: 78, attempts: 38, date: "Today" },
  { id: 2, quiz: "Physics Optics Quiz", classroom: "Class 10-B", avg: 82, attempts: 36, date: "Yesterday" },
  { id: 3, quiz: "Science Ch.8 Test", classroom: "Class 9-A", avg: 71, attempts: 40, date: "2 days ago" },
]

const UPCOMING = [
  { id: 1, title: "Chapter 6 Algebra", classroom: "Class 10-A", dueDate: "Tomorrow", status: "scheduled" },
  { id: 2, title: "Wave Mechanics", classroom: "Class 10-B", dueDate: "May 22", status: "draft" },
]

export default function TeacherOverview({ onNavigate }) {
  return (
    <div className="w-full min-w-0">
      <header className="dashboard-fade-in mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">Teacher Dashboard</h2>
        <p className="mt-1 text-sm text-slate-muted">Overview of your quizzes, classrooms and student performance</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Quizzes" value={24} subtext="+3 this month" accent="from-indigo-deep to-indigo-mid" glow="shadow-[0_8px_24px_rgba(37,32,100,0.18)]" delay={0} onClick={() => onNavigate("quiz-builder")} icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />} />
        <StatCard label="Active Classrooms" value={3} subtext="Across 3 grades" accent="from-aqua to-aqua-light" glow="shadow-glow-aqua" delay={80} onClick={() => onNavigate("classroom-view")} icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />} />
        <StatCard label="Avg Class Score" value="76%" subtext="Across all quizzes" accent="from-indigo-deep to-aqua" glow="shadow-[0_8px_24px_rgba(44,194,202,0.2)]" delay={160} icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />} />
        <StatCard label="Total Students" value={114} subtext="Across all classrooms" accent="from-charcoal to-indigo-deep" glow="shadow-[0_8px_24px_rgba(21,20,20,0.15)]" delay={240} icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="dashboard-fade-in rounded-2xl border border-indigo-deep/5 bg-white p-5 shadow-card sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-charcoal">Recent Quiz Results</h3>
            <button type="button" onClick={() => onNavigate("results")} className="text-sm font-medium text-indigo-deep hover:underline">View all →</button>
          </div>
          <div className="space-y-3">
            {RECENT_RESULTS.map((r) => (
              <div key={r.id} className="rounded-xl border border-indigo-deep/5 px-4 py-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-charcoal">{r.quiz}</p>
                    <p className="text-xs text-slate-muted">{r.classroom} · {r.attempts} attempts · {r.date}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${r.avg >= 80 ? "bg-emerald-100 text-emerald-700" : r.avg >= 60 ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-600"}`}>
                    {r.avg}% avg
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-fade-in rounded-2xl border border-indigo-deep/5 bg-white p-5 shadow-card sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-charcoal">Upcoming Quizzes</h3>
            <button type="button" onClick={() => onNavigate("quiz-builder")} className="text-sm font-medium text-indigo-deep hover:underline">Manage →</button>
          </div>
          <div className="space-y-3">
            {UPCOMING.map((q) => {
              const b = statusBadge(q.status)
              return (
                <div key={q.id} className="flex items-center justify-between rounded-xl border border-indigo-deep/5 px-4 py-3">
                  <div>
                    <p className="font-semibold text-charcoal">{q.title}</p>
                    <p className="text-xs text-slate-muted">{q.classroom} · Due {q.dueDate}</p>
                  </div>
                  <Badge variant={b.variant}>{b.label}</Badge>
                </div>
              )
            })}
            <button type="button" onClick={() => onNavigate("ai-quiz-generator")} className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-indigo-deep/20 py-3 text-sm font-medium text-indigo-deep/70 transition hover:border-indigo-deep/40 hover:text-indigo-deep">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              Generate with AI
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
