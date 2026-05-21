"use client"

import { useState } from "react"
import { toast } from "react-toastify"
import Badge, { statusBadge } from "@/components/ui/Badge"
import Button from "@/components/ui/Button"
import { getInitials } from "@/lib/utils"

const MOCK_CLASSROOMS = [
  {
    id: 1, name: "Class 10-A", subject: "Mathematics", students: [
      { id: 1, name: "Priya Sharma", email: "priya@school.edu", lastQuiz: "Ch5 Maths", score: 82, status: "active" },
      { id: 2, name: "Aarav Gupta", email: "aarav@school.edu", lastQuiz: "Ch5 Maths", score: 78, status: "active" },
      { id: 3, name: "Rohan Das", email: "rohan@school.edu", lastQuiz: "Ch5 Maths", score: 91, status: "active" },
    ]
  },
  {
    id: 2, name: "Class 10-B", subject: "Physics", students: [
      { id: 4, name: "Sneha Reddy", email: "sneha@school.edu", lastQuiz: "Optics Quiz", score: 88, status: "active" },
      { id: 5, name: "Karan Mehta", email: "karan@school.edu", lastQuiz: "Optics Quiz", score: 64, status: "inactive" },
    ]
  },
]

const QUIZZES = ["Chapter 5 Maths", "Physics Optics Quiz", "Science Ch.8", "History Essay"]

export default function ClassroomView() {
  const [selectedClassroom, setSelectedClassroom] = useState(MOCK_CLASSROOMS[0])
  const [assignQuiz, setAssignQuiz] = useState("")

  function handleAssign() {
    if (!assignQuiz) { toast.warn("Please select a quiz to assign."); return }
    toast.success(`"${assignQuiz}" assigned to ${selectedClassroom.name}!`)
    setAssignQuiz("")
  }

  return (
    <div className="w-full min-w-0">
      <header className="dashboard-fade-in mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">My Classrooms</h2>
        <p className="mt-1 text-sm text-slate-muted">View your classrooms, students and assign quizzes</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[240px,1fr]">
        <div className="space-y-2">
          {MOCK_CLASSROOMS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedClassroom(c)}
              className={`w-full rounded-xl border p-4 text-left transition ${selectedClassroom.id === c.id ? "border-indigo-deep/20 bg-indigo-deep/5" : "border-indigo-deep/5 bg-white hover:border-indigo-deep/15"}`}
            >
              <p className={`font-semibold ${selectedClassroom.id === c.id ? "text-indigo-deep" : "text-charcoal"}`}>{c.name}</p>
              <p className="text-xs text-slate-muted">{c.subject} · {c.students.length} students</p>
            </button>
          ))}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-indigo-deep/10 bg-white p-5 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-charcoal">{selectedClassroom.name}</h3>
              <div className="flex items-center gap-2">
                <select
                  value={assignQuiz}
                  onChange={(e) => setAssignQuiz(e.target.value)}
                  className="rounded-xl border border-indigo-deep/10 bg-white px-3 py-2 text-sm text-charcoal focus:border-indigo-deep/30 focus:outline-none"
                >
                  <option value="">Select quiz to assign…</option>
                  {QUIZZES.map((q) => <option key={q} value={q}>{q}</option>)}
                </select>
                <Button variant="primary" size="sm" onClick={handleAssign}>Assign</Button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <div className="min-w-[480px]">
                <div className="grid grid-cols-[minmax(0,2fr)_1fr_0.8fr_0.7fr] gap-4 border-b border-indigo-deep/8 bg-cool-white/80 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-muted">
                  <div>Student</div><div>Last Quiz</div><div>Score</div><div>Status</div>
                </div>
                <div className="divide-y divide-indigo-deep/5">
                  {selectedClassroom.students.map((s) => {
                    const b = statusBadge(s.status)
                    return (
                      <div key={s.id} className="grid grid-cols-[minmax(0,2fr)_1fr_0.8fr_0.7fr] gap-4 px-4 py-3 transition-colors hover:bg-indigo-deep/[0.02]">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-aqua text-xs font-bold text-white">{getInitials(s.name)}</div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-charcoal">{s.name}</p>
                            <p className="truncate text-xs text-slate-muted">{s.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center text-sm text-slate-muted">{s.lastQuiz}</div>
                        <div className="flex items-center">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${s.score >= 80 ? "bg-emerald-100 text-emerald-700" : s.score >= 60 ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-600"}`}>{s.score}%</span>
                        </div>
                        <div className="flex items-center"><Badge variant={b.variant}>{b.label}</Badge></div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
