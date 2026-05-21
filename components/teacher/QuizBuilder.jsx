"use client"

import { useState } from "react"
import { toast } from "react-toastify"
import Badge, { statusBadge } from "@/components/ui/Badge"
import Button from "@/components/ui/Button"
import Modal from "@/components/ui/Modal"
import { Input, Select, Textarea } from "@/components/ui/Input"

const MOCK_QUIZZES = [
  { id: 1, title: "Chapter 5 Maths", subject: "Mathematics", questions: 20, classroom: "Class 10-A", status: "active", attempts: 38 },
  { id: 2, title: "Physics Optics Quiz", subject: "Physics", questions: 15, classroom: "Class 10-B", status: "active", attempts: 36 },
  { id: 3, title: "Science Ch.8 Test", subject: "Science", questions: 25, classroom: "Class 9-A", status: "draft", attempts: 0 },
  { id: 4, title: "History Essay Quiz", subject: "History", questions: 10, classroom: "Class 9-B", status: "active", attempts: 40 },
]

const classrooms = ["Class 9-A", "Class 9-B", "Class 10-A", "Class 10-B"]
const initial = { title: "", subject: "", classroom: classrooms[0], difficulty: "medium", timeLimit: "30" }

const questionTypes = [
  { id: "mcq", label: "Multiple Choice" },
  { id: "truefalse", label: "True / False" },
  { id: "short", label: "Short Answer" },
]

export default function QuizBuilder() {
  const [quizzes, setQuizzes] = useState(MOCK_QUIZZES)
  const [createModal, setCreateModal] = useState(false)
  const [deleteModal, setDeleteModal] = useState(null)
  const [form, setForm] = useState(initial)
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(false)

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }))

  function addQuestion() {
    setQuestions((p) => [...p, { id: Date.now(), type: "mcq", text: "", options: ["", "", "", ""], correct: 0 }])
  }

  function removeQuestion(id) {
    setQuestions((p) => p.filter((q) => q.id !== id))
  }

  function updateQuestion(id, field, value) {
    setQuestions((p) => p.map((q) => q.id === id ? { ...q, [field]: value } : q))
  }

  async function handleCreate(e) {
    e.preventDefault()
    if (questions.length === 0) { toast.warn("Add at least one question."); return }
    setLoading(true)
    await new Promise((r) => setTimeout(r, 800))
    setQuizzes((p) => [...p, { id: Date.now(), title: form.title, subject: form.subject, questions: questions.length, classroom: form.classroom, status: "draft", attempts: 0 }])
    toast.success(`Quiz "${form.title}" created!`)
    setForm(initial); setQuestions([]); setCreateModal(false); setLoading(false)
  }

  function handleDelete(q) {
    setQuizzes((p) => p.filter((x) => x.id !== q.id))
    toast.success(`Quiz "${q.title}" deleted.`)
    setDeleteModal(null)
  }

  function toggleStatus(q) {
    setQuizzes((p) => p.map((x) => x.id === q.id ? { ...x, status: x.status === "active" ? "draft" : "active" } : x))
    toast.info(`Quiz "${q.title}" ${q.status === "active" ? "set to draft" : "published"}.`)
  }

  return (
    <div className="w-full min-w-0">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">Quiz Builder</h2>
            <span className="rounded-full bg-indigo-deep/10 px-3 py-0.5 text-sm font-semibold text-indigo-deep">{quizzes.length} quizzes</span>
          </div>
          <p className="mt-1 text-sm text-slate-muted">Create, manage and publish quizzes for your classrooms</p>
        </div>
        <Button variant="primary" onClick={() => setCreateModal(true)} className="shrink-0">+ Create Quiz</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {quizzes.map((q) => {
          const b = statusBadge(q.status)
          return (
            <div key={q.id} className="dashboard-fade-in rounded-2xl border border-indigo-deep/5 bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-soft">
              <div className="mb-3 flex items-start justify-between gap-2">
                <Badge variant={b.variant}>{b.label}</Badge>
                <button type="button" onClick={() => setDeleteModal(q)} className="text-slate-muted/60 hover:text-red-500">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
              <h3 className="text-lg font-bold text-charcoal">{q.title}</h3>
              <p className="mt-0.5 text-sm text-slate-muted">{q.subject} · {q.classroom}</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-indigo-deep/5 p-3 text-center">
                  <p className="text-xl font-bold text-indigo-deep">{q.questions}</p>
                  <p className="text-xs text-slate-muted">Questions</p>
                </div>
                <div className="rounded-xl bg-aqua/10 p-3 text-center">
                  <p className="text-xl font-bold text-aqua">{q.attempts}</p>
                  <p className="text-xs text-slate-muted">Attempts</p>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <button type="button" onClick={() => toggleStatus(q)} className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${q.status === "active" ? "bg-amber-100 text-amber-700 hover:bg-amber-200" : "bg-indigo-deep/10 text-indigo-deep hover:bg-indigo-deep hover:text-white"}`}>
                  {q.status === "active" ? "Set Draft" : "Publish"}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <Modal open={createModal} onClose={() => setCreateModal(false)} title="Create New Quiz" maxWidth="max-w-2xl">
        <form onSubmit={handleCreate} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Quiz Title" required value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="e.g. Chapter 5 Maths" />
            <Input label="Subject" required value={form.subject} onChange={(e) => update("subject", e.target.value)} placeholder="e.g. Mathematics" />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Select label="Classroom" value={form.classroom} onChange={(e) => update("classroom", e.target.value)}>
              {classrooms.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
            <Select label="Difficulty" value={form.difficulty} onChange={(e) => update("difficulty", e.target.value)}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </Select>
            <Input label="Time Limit (min)" type="number" min="5" max="180" value={form.timeLimit} onChange={(e) => update("timeLimit", e.target.value)} />
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <label className="text-sm font-medium text-charcoal">Questions ({questions.length})</label>
              <Button type="button" variant="ghost" size="sm" onClick={addQuestion}>+ Add Question</Button>
            </div>
            <div className="max-h-60 space-y-3 overflow-y-auto pr-1">
              {questions.map((q, i) => (
                <div key={q.id} className="rounded-xl border border-indigo-deep/10 p-3">
                  <div className="flex items-start gap-2">
                    <span className="mt-0.5 shrink-0 rounded-full bg-indigo-deep/10 px-2 py-0.5 text-xs font-bold text-indigo-deep">{i + 1}</span>
                    <Textarea className="flex-1" rows={2} placeholder="Question text…" value={q.text} onChange={(e) => updateQuestion(q.id, "text", e.target.value)} />
                    <button type="button" onClick={() => removeQuestion(q.id)} className="mt-0.5 text-red-400 hover:text-red-600">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                </div>
              ))}
              {questions.length === 0 && (
                <button type="button" onClick={addQuestion} className="flex w-full items-center justify-center rounded-xl border border-dashed border-indigo-deep/20 py-4 text-sm text-slate-muted hover:border-indigo-deep/40 hover:text-indigo-deep">
                  Click to add your first question
                </button>
              )}
            </div>
          </div>

          <div className="flex gap-3 border-t border-indigo-deep/8 pt-4">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setCreateModal(false)}>Cancel</Button>
            <Button type="submit" variant="primary" className="flex-1" isLoading={loading}>Create Quiz</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(deleteModal)} onClose={() => setDeleteModal(null)} title="Delete Quiz">
        <p className="text-sm text-slate-muted">Delete <span className="font-semibold text-charcoal">"{deleteModal?.title}"</span>? All attempts and results will be removed.</p>
        <div className="mt-6 flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setDeleteModal(null)}>Cancel</Button>
          <Button variant="danger" className="flex-1" onClick={() => deleteModal && handleDelete(deleteModal)}>Delete</Button>
        </div>
      </Modal>
    </div>
  )
}
