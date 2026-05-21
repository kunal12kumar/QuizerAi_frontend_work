"use client"

import { useState } from "react"
import { toast } from "react-toastify"
import Button from "@/components/ui/Button"
import Modal from "@/components/ui/Modal"
import { Input, Select } from "@/components/ui/Input"

const MOCK_CLASSROOMS = [
  { id: 1, name: "Class 10-A", grade: "10", section: "A", teacher: "Mr. Ramesh Kumar", students: 38, subject: "Mathematics" },
  { id: 2, name: "Class 10-B", grade: "10", section: "B", teacher: "Ms. Deepa Nair", students: 36, subject: "Physics" },
  { id: 3, name: "Class 9-A", grade: "9", section: "A", teacher: "Mr. Ajay Singh", students: 40, subject: "Chemistry" },
  { id: 4, name: "Class 9-B", grade: "9", section: "B", teacher: "Ms. Preethi Rajan", students: 39, subject: "Biology" },
]

const teachers = ["Mr. Ramesh Kumar", "Ms. Deepa Nair", "Mr. Ajay Singh", "Ms. Preethi Rajan", "Mr. Sundar Patel"]
const grades = ["6", "7", "8", "9", "10", "11", "12"]
const sections = ["A", "B", "C", "D"]
const initial = { grade: "10", section: "A", teacher: teachers[0], subject: "" }

export default function ClassroomBuilder() {
  const [classrooms, setClassrooms] = useState(MOCK_CLASSROOMS)
  const [addModal, setAddModal] = useState(false)
  const [deleteModal, setDeleteModal] = useState(null)
  const [form, setForm] = useState(initial)
  const [loading, setLoading] = useState(false)

  async function handleCreate(e) {
    e.preventDefault()
    setLoading(true)
    await new Promise((r) => setTimeout(r, 600))
    const name = `Class ${form.grade}-${form.section}`
    setClassrooms((p) => [...p, { id: Date.now(), name, grade: form.grade, section: form.section, teacher: form.teacher, students: 0, subject: form.subject }])
    toast.success(`${name} created successfully.`)
    setForm(initial); setAddModal(false); setLoading(false)
  }

  function handleDelete(c) {
    setClassrooms((p) => p.filter((x) => x.id !== c.id))
    toast.success(`${c.name} deleted.`)
    setDeleteModal(null)
  }

  return (
    <div className="w-full min-w-0">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">Classrooms</h2>
            <span className="rounded-full bg-indigo-deep/10 px-3 py-0.5 text-sm font-semibold text-indigo-deep">{classrooms.length} active</span>
          </div>
          <p className="mt-1 text-sm text-slate-muted">Create and manage classrooms, assign teachers and track students</p>
        </div>
        <Button variant="primary" onClick={() => setAddModal(true)} className="shrink-0">+ New Classroom</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {classrooms.map((c) => (
          <div key={c.id} className="dashboard-fade-in rounded-2xl border border-indigo-deep/5 bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-soft">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-deep to-indigo-mid text-white">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <button type="button" onClick={() => setDeleteModal(c)} className="text-slate-muted/60 transition hover:text-red-500">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
            <h3 className="text-lg font-bold text-charcoal">{c.name}</h3>
            <p className="mt-1 text-sm text-slate-muted">{c.subject}</p>
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2 text-sm text-charcoal/80">
                <svg className="h-4 w-4 text-indigo-deep/60" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                {c.teacher}
              </div>
              <div className="flex items-center gap-2 text-sm text-charcoal/80">
                <svg className="h-4 w-4 text-aqua/80" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                {c.students} students
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={addModal} onClose={() => setAddModal(false)} title="Create New Classroom">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Select label="Grade" value={form.grade} onChange={(e) => setForm((p) => ({ ...p, grade: e.target.value }))}>
              {grades.map((g) => <option key={g} value={g}>Grade {g}</option>)}
            </Select>
            <Select label="Section" value={form.section} onChange={(e) => setForm((p) => ({ ...p, section: e.target.value }))}>
              {sections.map((s) => <option key={s} value={s}>Section {s}</option>)}
            </Select>
          </div>
          <Select label="Class Teacher" value={form.teacher} onChange={(e) => setForm((p) => ({ ...p, teacher: e.target.value }))}>
            {teachers.map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
          <Input label="Primary Subject" value={form.subject} onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))} placeholder="e.g. Mathematics" />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setAddModal(false)}>Cancel</Button>
            <Button type="submit" variant="primary" className="flex-1" isLoading={loading}>Create Classroom</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(deleteModal)} onClose={() => setDeleteModal(null)} title="Delete Classroom">
        <p className="text-sm text-slate-muted">Delete <span className="font-semibold text-charcoal">{deleteModal?.name}</span>? All associated data will be preserved but the classroom will be removed.</p>
        <div className="mt-6 flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setDeleteModal(null)}>Cancel</Button>
          <Button variant="danger" className="flex-1" onClick={() => deleteModal && handleDelete(deleteModal)}>Delete</Button>
        </div>
      </Modal>
    </div>
  )
}
