"use client"

import { useMemo, useState } from "react"
import { toast } from "react-toastify"
import Badge, { statusBadge } from "@/components/ui/Badge"
import SearchBar from "@/components/ui/SearchBar"
import Button from "@/components/ui/Button"
import Modal from "@/components/ui/Modal"
import { Input, Select } from "@/components/ui/Input"
import { getInitials, formatDate } from "@/lib/utils"

const MOCK = [
  { id: 1, name: "Priya Sharma", email: "priya@school.edu", classroom: "Class 10-A", enrolledAt: "2025-06-01", status: "active" },
  { id: 2, name: "Aarav Gupta", email: "aarav@school.edu", classroom: "Class 10-A", enrolledAt: "2025-06-01", status: "active" },
  { id: 3, name: "Sneha Reddy", email: "sneha@school.edu", classroom: "Class 10-B", enrolledAt: "2025-06-02", status: "active" },
  { id: 4, name: "Karan Mehta", email: "karan@school.edu", classroom: "Class 9-A", enrolledAt: "2025-06-05", status: "inactive" },
  { id: 5, name: "Nisha Pillai", email: "nisha@school.edu", classroom: "Class 9-B", enrolledAt: "2025-06-05", status: "active" },
]

const classrooms = ["Class 9-A", "Class 9-B", "Class 10-A", "Class 10-B"]
const initial = { name: "", email: "", classroom: classrooms[0] }

export default function StudentManagement() {
  const [students, setStudents] = useState(MOCK)
  const [query, setQuery] = useState("")
  const [addModal, setAddModal] = useState(false)
  const [deleteModal, setDeleteModal] = useState(null)
  const [form, setForm] = useState(initial)
  const [loading, setLoading] = useState(false)

  const visible = useMemo(() => {
    const q = query.toLowerCase()
    return !q ? students : students.filter((s) => s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q) || s.classroom.toLowerCase().includes(q))
  }, [students, query])

  async function handleAdd(e) {
    e.preventDefault()
    setLoading(true)
    await new Promise((r) => setTimeout(r, 600))
    setStudents((p) => [...p, { id: Date.now(), ...form, enrolledAt: new Date().toISOString(), status: "active" }])
    toast.success(`${form.name} enrolled successfully.`)
    setForm(initial); setAddModal(false); setLoading(false)
  }

  function handleDelete(s) {
    setStudents((p) => p.filter((x) => x.id !== s.id))
    toast.success(`${s.name} removed from institution.`)
    setDeleteModal(null)
  }

  return (
    <div className="w-full min-w-0">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">Students</h2>
            <span className="rounded-full bg-indigo-deep/10 px-3 py-0.5 text-sm font-semibold text-indigo-deep">{students.length} enrolled</span>
          </div>
          <p className="mt-1 text-sm text-slate-muted">Manage enrolled students across all classrooms</p>
        </div>
        <Button variant="primary" onClick={() => setAddModal(true)} className="shrink-0">+ Enroll Student</Button>
      </div>

      <div className="mb-4 max-w-md"><SearchBar value={query} onChange={setQuery} placeholder="Search students…" /></div>

      <div className="overflow-x-auto rounded-2xl border border-indigo-deep/5 bg-white shadow-card">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-[minmax(0,2fr)_1fr_0.9fr_0.7fr_auto] gap-4 border-b border-indigo-deep/8 bg-cool-white/80 px-6 py-3 text-xs font-semibold uppercase tracking-wide text-slate-muted">
            <div>Student</div><div>Classroom</div><div>Enrolled</div><div>Status</div><div className="text-right">Actions</div>
          </div>
          <div className="divide-y divide-indigo-deep/5">
            {visible.map((s) => {
              const b = statusBadge(s.status)
              return (
                <div key={s.id} className="grid grid-cols-[minmax(0,2fr)_1fr_0.9fr_0.7fr_auto] gap-4 px-6 py-4 transition-colors hover:bg-indigo-deep/[0.02]">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-aqua text-xs font-bold text-white">{getInitials(s.name)}</div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-charcoal">{s.name}</p>
                      <p className="truncate text-xs text-slate-muted">{s.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center text-sm text-charcoal">{s.classroom}</div>
                  <div className="flex items-center text-sm text-charcoal">{formatDate(s.enrolledAt)}</div>
                  <div className="flex items-center"><Badge variant={b.variant}>{b.label}</Badge></div>
                  <div className="flex items-center justify-end">
                    <button type="button" onClick={() => setDeleteModal(s)} className="rounded-lg bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-600 hover:text-white">Remove</button>
                  </div>
                </div>
              )
            })}
          </div>
          {visible.length === 0 && <div className="px-6 py-12 text-center text-sm text-slate-muted">No students match your search.</div>}
        </div>
      </div>

      <Modal open={addModal} onClose={() => setAddModal(false)} title="Enroll New Student">
        <form onSubmit={handleAdd} className="space-y-4">
          <Input label="Full Name" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="e.g. Priya Sharma" />
          <Input label="Email Address" type="email" required value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} placeholder="student@school.edu" />
          <Select label="Classroom" value={form.classroom} onChange={(e) => setForm((p) => ({ ...p, classroom: e.target.value }))}>
            {classrooms.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setAddModal(false)}>Cancel</Button>
            <Button type="submit" variant="primary" className="flex-1" isLoading={loading}>Enroll Student</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(deleteModal)} onClose={() => setDeleteModal(null)} title="Remove Student">
        <p className="text-sm text-slate-muted">Are you sure you want to remove <span className="font-semibold text-charcoal">{deleteModal?.name}</span>?</p>
        <div className="mt-6 flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setDeleteModal(null)}>Cancel</Button>
          <Button variant="danger" className="flex-1" onClick={() => deleteModal && handleDelete(deleteModal)}>Remove</Button>
        </div>
      </Modal>
    </div>
  )
}
