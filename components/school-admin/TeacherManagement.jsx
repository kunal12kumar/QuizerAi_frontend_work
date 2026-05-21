"use client"

import { useMemo, useState } from "react"
import { toast } from "react-toastify"
import Badge, { statusBadge } from "@/components/ui/Badge"
import SearchBar from "@/components/ui/SearchBar"
import Button from "@/components/ui/Button"
import Modal from "@/components/ui/Modal"
import { Input } from "@/components/ui/Input"
import { getInitials } from "@/lib/utils"

const MOCK = [
  { id: 1, name: "Mr. Ramesh Kumar", email: "ramesh@school.edu", subject: "Mathematics", classrooms: 3, status: "active" },
  { id: 2, name: "Ms. Deepa Nair", email: "deepa@school.edu", subject: "Physics", classrooms: 2, status: "active" },
  { id: 3, name: "Mr. Ajay Singh", email: "ajay@school.edu", subject: "Chemistry", classrooms: 2, status: "inactive" },
  { id: 4, name: "Ms. Preethi Rajan", email: "preethi@school.edu", subject: "Biology", classrooms: 3, status: "active" },
  { id: 5, name: "Mr. Sundar Patel", email: "sundar@school.edu", subject: "History", classrooms: 1, status: "active" },
]

const initial = { name: "", email: "", subject: "" }

export default function TeacherManagement() {
  const [teachers, setTeachers] = useState(MOCK)
  const [query, setQuery] = useState("")
  const [addModal, setAddModal] = useState(false)
  const [deleteModal, setDeleteModal] = useState(null)
  const [form, setForm] = useState(initial)
  const [loading, setLoading] = useState(false)

  const visible = useMemo(() => {
    const q = query.toLowerCase()
    return !q ? teachers : teachers.filter((t) => t.name.toLowerCase().includes(q) || t.email.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q))
  }, [teachers, query])

  async function handleAdd(e) {
    e.preventDefault()
    setLoading(true)
    await new Promise((r) => setTimeout(r, 600))
    setTeachers((p) => [...p, { id: Date.now(), ...form, classrooms: 0, status: "active" }])
    toast.success(`${form.name} added as teacher.`)
    setForm(initial); setAddModal(false); setLoading(false)
  }

  function handleDelete(t) {
    setTeachers((p) => p.filter((x) => x.id !== t.id))
    toast.success(`${t.name} removed from institution.`)
    setDeleteModal(null)
  }

  function handleToggle(t) {
    setTeachers((p) => p.map((x) => x.id === t.id ? { ...x, status: x.status === "active" ? "inactive" : "active" } : x))
    toast.info(`${t.name} ${t.status === "active" ? "deactivated" : "activated"}.`)
  }

  return (
    <div className="w-full min-w-0">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">Teachers</h2>
            <span className="rounded-full bg-indigo-deep/10 px-3 py-0.5 text-sm font-semibold text-indigo-deep">{teachers.length} total</span>
          </div>
          <p className="mt-1 text-sm text-slate-muted">Manage teaching staff for your institution</p>
        </div>
        <Button variant="primary" onClick={() => setAddModal(true)} className="shrink-0">
          + Add Teacher
        </Button>
      </div>

      <div className="mb-4 max-w-md"><SearchBar value={query} onChange={setQuery} placeholder="Search teachers…" /></div>

      <div className="overflow-x-auto rounded-2xl border border-indigo-deep/5 bg-white shadow-card">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-[minmax(0,2fr)_1fr_0.7fr_0.6fr_auto] gap-4 border-b border-indigo-deep/8 bg-cool-white/80 px-6 py-3 text-xs font-semibold uppercase tracking-wide text-slate-muted">
            <div>Teacher</div><div>Subject</div><div>Classrooms</div><div>Status</div><div className="text-right">Actions</div>
          </div>
          <div className="divide-y divide-indigo-deep/5">
            {visible.map((t) => {
              const b = statusBadge(t.status)
              return (
                <div key={t.id} className="grid grid-cols-[minmax(0,2fr)_1fr_0.7fr_0.6fr_auto] gap-4 px-6 py-4 transition-colors hover:bg-indigo-deep/[0.02]">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-deep text-xs font-bold text-white">{getInitials(t.name)}</div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-charcoal">{t.name}</p>
                      <p className="truncate text-xs text-slate-muted">{t.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center text-sm text-charcoal">{t.subject}</div>
                  <div className="flex items-center text-sm tabular-nums text-charcoal">{t.classrooms}</div>
                  <div className="flex items-center"><Badge variant={b.variant}>{b.label}</Badge></div>
                  <div className="flex items-center justify-end gap-2">
                    <button type="button" onClick={() => handleToggle(t)} className="rounded-lg bg-indigo-deep/10 px-3 py-1.5 text-xs font-semibold text-indigo-deep transition hover:bg-indigo-deep hover:text-white">{t.status === "active" ? "Deactivate" : "Activate"}</button>
                    <button type="button" onClick={() => setDeleteModal(t)} className="rounded-lg bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-600 hover:text-white">Remove</button>
                  </div>
                </div>
              )
            })}
          </div>
          {visible.length === 0 && <div className="px-6 py-12 text-center text-sm text-slate-muted">No teachers match your search.</div>}
        </div>
      </div>

      <Modal open={addModal} onClose={() => setAddModal(false)} title="Add New Teacher">
        <form onSubmit={handleAdd} className="space-y-4">
          <Input label="Full Name" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="e.g. Mr. Ramesh Kumar" />
          <Input label="Email Address" type="email" required value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} placeholder="teacher@school.edu" />
          <Input label="Subject" required value={form.subject} onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))} placeholder="e.g. Mathematics" />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setAddModal(false)}>Cancel</Button>
            <Button type="submit" variant="primary" className="flex-1" isLoading={loading}>Add Teacher</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(deleteModal)} onClose={() => setDeleteModal(null)} title="Remove Teacher">
        <p className="text-sm text-slate-muted">Are you sure you want to remove <span className="font-semibold text-charcoal">{deleteModal?.name}</span>? This action cannot be undone.</p>
        <div className="mt-6 flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setDeleteModal(null)}>Cancel</Button>
          <Button variant="danger" className="flex-1" onClick={() => deleteModal && handleDelete(deleteModal)}>Remove</Button>
        </div>
      </Modal>
    </div>
  )
}
