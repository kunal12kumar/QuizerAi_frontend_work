"use client"

import { useState } from "react"
import { toast } from "react-toastify"
import Button from "@/components/ui/Button"
import { Input, Select } from "@/components/ui/Input"
import { aiApi } from "@/lib/api/ai"

const STEPS = ["Configure", "Generating", "Preview", "Saved"]

function StepIndicator({ step }) {
  return (
    <div className="mb-8 flex items-center gap-2">
      {STEPS.map((s, i) => (
        <div key={s} className="flex items-center gap-2">
          <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition-all ${i < step ? "bg-aqua text-white" : i === step ? "bg-indigo-deep text-white shadow-soft" : "bg-indigo-deep/10 text-slate-muted"}`}>
            {i < step ? (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            ) : (
              i + 1
            )}
          </div>
          <span className={`hidden text-sm font-medium sm:block ${i === step ? "text-indigo-deep" : "text-slate-muted"}`}>{s}</span>
          {i < STEPS.length - 1 && <div className={`h-0.5 w-8 rounded-full transition-all sm:w-12 ${i < step ? "bg-aqua" : "bg-indigo-deep/10"}`} />}
        </div>
      ))}
    </div>
  )
}

const MOCK_GENERATED = [
  { id: 1, type: "MCQ", text: "What is the derivative of sin(x)?", options: ["cos(x)", "-cos(x)", "-sin(x)", "tan(x)"], correct: 0 },
  { id: 2, type: "MCQ", text: "Evaluate: ∫ x² dx", options: ["x³/3 + C", "x³ + C", "2x + C", "x²/2 + C"], correct: 0 },
  { id: 3, type: "True/False", text: "The integral of a constant is always zero.", correct: false },
  { id: 4, type: "MCQ", text: "What is the limit of sin(x)/x as x → 0?", options: ["0", "1", "∞", "undefined"], correct: 1 },
  { id: 5, type: "Short Answer", text: "State the Fundamental Theorem of Calculus in your own words." },
]

export default function AIQuizGenerator() {
  const [step, setStep] = useState(0)
  const [topic, setTopic] = useState("")
  const [numQuestions, setNumQuestions] = useState("10")
  const [difficulty, setDifficulty] = useState("medium")
  const [classroom, setClassroom] = useState("Class 10-A")
  const [generatedQuestions, setGeneratedQuestions] = useState([])
  const [quizTitle, setQuizTitle] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleGenerate(e) {
    e.preventDefault()
    if (!topic.trim()) { toast.warn("Please enter a topic."); return }
    setStep(1)
    setLoading(true)
    try {
      const result = await aiApi.generateQuiz(topic, parseInt(numQuestions), difficulty)
      setGeneratedQuestions(result?.questions ?? MOCK_GENERATED)
      setQuizTitle(`${topic} Quiz`)
    } catch {
      setGeneratedQuestions(MOCK_GENERATED)
      setQuizTitle(`${topic} Quiz`)
    }
    setLoading(false)
    setStep(2)
  }

  async function handleSave() {
    setLoading(true)
    await new Promise((r) => setTimeout(r, 700))
    toast.success(`"${quizTitle}" saved to your quiz library!`)
    setLoading(false)
    setStep(3)
  }

  function handleRestart() {
    setStep(0); setTopic(""); setGeneratedQuestions([]); setQuizTitle("")
  }

  return (
    <div className="w-full min-w-0">
      <header className="dashboard-fade-in mb-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-deep to-aqua text-white">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">AI Quiz Generator</h2>
            <p className="text-sm text-slate-muted">Generate high-quality quizzes in seconds using AI</p>
          </div>
        </div>
      </header>

      <StepIndicator step={step} />

      {step === 0 && (
        <form onSubmit={handleGenerate} className="dashboard-fade-in rounded-2xl border border-indigo-deep/10 bg-white p-6 shadow-card sm:p-8">
          <h3 className="text-lg font-semibold text-charcoal">Configure Your Quiz</h3>
          <p className="mt-1 text-sm text-slate-muted">Enter the topic and parameters for AI to generate your quiz</p>
          <div className="mt-6 space-y-5">
            <Input label="Topic / Subject" required value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Calculus Derivatives, World War II, Photosynthesis…" />
            <div className="grid gap-4 sm:grid-cols-3">
              <Select label="Number of Questions" value={numQuestions} onChange={(e) => setNumQuestions(e.target.value)}>
                {[5, 10, 15, 20, 25].map((n) => <option key={n} value={n}>{n} questions</option>)}
              </Select>
              <Select label="Difficulty" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </Select>
              <Select label="Target Classroom" value={classroom} onChange={(e) => setClassroom(e.target.value)}>
                {["Class 9-A", "Class 9-B", "Class 10-A", "Class 10-B"].map((c) => <option key={c} value={c}>{c}</option>)}
              </Select>
            </div>
            <div className="rounded-xl border border-aqua/20 bg-aqua/5 p-4">
              <div className="flex items-start gap-3">
                <svg className="h-5 w-5 shrink-0 text-aqua" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <p className="text-sm text-charcoal/80">AI will generate a mix of MCQ, True/False, and Short Answer questions tailored to the difficulty level you select.</p>
              </div>
            </div>
          </div>
          <div className="mt-8">
            <Button type="submit" variant="primary" rounded="full" size="lg">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              Generate Quiz with AI
            </Button>
          </div>
        </form>
      )}

      {step === 1 && (
        <div className="dashboard-fade-in flex flex-col items-center justify-center rounded-2xl border border-indigo-deep/10 bg-white py-24 shadow-card">
          <div className="relative mb-6">
            <div className="h-16 w-16 rounded-full bg-gradient-to-br from-indigo-deep to-aqua opacity-20 blur-xl absolute inset-0" />
            <svg className="h-16 w-16 animate-spin text-indigo-deep" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
              <path className="opacity-80" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-charcoal">AI is generating your quiz…</h3>
          <p className="mt-2 text-sm text-slate-muted">Creating {numQuestions} {difficulty} questions about <span className="font-semibold text-indigo-deep">"{topic}"</span></p>
          <div className="mt-6 flex items-center gap-2 rounded-full bg-indigo-deep/5 px-4 py-2">
            <span className="h-2 w-2 rounded-full bg-aqua pulse-soft" />
            <span className="text-sm font-medium text-indigo-deep">Processing with AI…</span>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="dashboard-fade-in space-y-4">
          <div className="rounded-2xl border border-aqua/20 bg-aqua/5 p-4">
            <div className="flex items-center gap-2">
              <svg className="h-5 w-5 text-aqua" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <p className="font-medium text-charcoal">Generated {generatedQuestions.length} questions for <span className="text-indigo-deep">"{topic}"</span></p>
            </div>
          </div>

          <div className="rounded-2xl border border-indigo-deep/10 bg-white p-5 shadow-card sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-4">
              <Input value={quizTitle} onChange={(e) => setQuizTitle(e.target.value)} placeholder="Quiz title…" className="max-w-sm" />
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={handleRestart}>Regenerate</Button>
                <Button variant="primary" size="sm" isLoading={loading} onClick={handleSave}>Save Quiz</Button>
              </div>
            </div>
            <div className="space-y-4">
              {generatedQuestions.map((q, i) => (
                <div key={q.id} className="rounded-xl border border-indigo-deep/5 bg-cool-white/50 p-4">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 shrink-0 rounded-full bg-indigo-deep/10 px-2 py-0.5 text-xs font-bold text-indigo-deep">{i + 1}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-aqua/10 px-2 py-0.5 text-xs font-medium text-aqua">{q.type}</span>
                      </div>
                      <p className="mt-2 text-sm font-medium text-charcoal">{q.text}</p>
                      {q.options && (
                        <div className="mt-2 space-y-1">
                          {q.options.map((opt, oi) => (
                            <div key={oi} className={`rounded-lg px-3 py-1.5 text-sm ${oi === q.correct ? "bg-emerald-50 text-emerald-700 font-medium" : "text-slate-muted"}`}>
                              {String.fromCharCode(65 + oi)}. {opt}
                            </div>
                          ))}
                        </div>
                      )}
                      {q.type === "True/False" && (
                        <p className="mt-2 text-sm text-emerald-600 font-medium">Answer: {q.correct ? "True" : "False"}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="dashboard-fade-in flex flex-col items-center justify-center rounded-2xl border border-indigo-deep/10 bg-white py-24 shadow-card">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
            <svg className="h-8 w-8 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-charcoal">Quiz Saved Successfully!</h3>
          <p className="mt-2 text-sm text-slate-muted">"{quizTitle}" is now in your quiz library and ready to assign.</p>
          <Button variant="primary" className="mt-8" onClick={handleRestart}>Generate Another Quiz</Button>
        </div>
      )}
    </div>
  )
}
