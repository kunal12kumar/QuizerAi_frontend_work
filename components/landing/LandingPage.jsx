import Link from "next/link"
import Navbar from "@/components/layout/Navbar"
import { QUIZER_LOGO_SRC } from "@/lib/brand"

const features = [
  {
    title: "AI Quiz Generator",
    description: "Generate high-quality quizzes on any topic in seconds with advanced AI — from MCQs to open-ended.",
    icon: "M13 10V3L4 14h7v7l9-11h-7z",
  },
  {
    title: "AI Tutor Chat",
    description: "Real-time streaming AI tutor available 24/7 to help students learn at their own pace.",
    icon: "M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z",
  },
  {
    title: "Progress Tracking",
    description: "Real-time dashboards and predictive insights for every student, classroom, and institution.",
    icon: "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6",
  },
  {
    title: "School Management",
    description: "Manage teachers, students, classrooms, and assignments all from one unified platform.",
    icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
  },
]

const stats = [
  { value: "30,000+", label: "Students" },
  { value: "500+", label: "Schools" },
  { value: "1M+", label: "Quizzes Generated" },
  { value: "99.9%", label: "Uptime" },
]

const roles = [
  {
    role: "Global Admin",
    description: "Manage all institutions, subscriptions, payments, and platform analytics.",
    color: "from-indigo-deep to-indigo-mid",
    href: "/login",
  },
  {
    role: "School Admin",
    description: "Manage teachers, students, classrooms, and school-level operations.",
    color: "from-indigo-mid to-aqua",
    href: "/login",
  },
  {
    role: "Teacher",
    description: "Build quizzes, generate AI content, view results, and manage classrooms.",
    color: "from-aqua to-aqua-light",
    href: "/login",
  },
  {
    role: "Student",
    description: "Attempt quizzes, chat with the AI tutor, submit assignments, and track progress.",
    color: "from-aqua-light to-indigo-deep",
    href: "/login",
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-cool-white">
      <Navbar />
      <main>
        {/* Hero */}
        <section className="bg-mesh-hero relative overflow-hidden pb-16 pt-28 sm:pb-24 sm:pt-32 lg:pb-28 lg:pt-36">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 right-0 h-[500px] w-[500px] rounded-full bg-aqua/10 blur-3xl" />
            <div className="absolute bottom-0 left-0 h-[400px] w-[400px] rounded-full bg-indigo-deep/5 blur-3xl" />
          </div>
          <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
            <div className="mx-auto max-w-2xl text-center">
              <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight text-gradient-hero sm:text-5xl lg:text-[3.25rem]">
                AI-Powered School Management, Simplified
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-slate-muted sm:text-xl">
                Automate quizzes, track student progress, manage institutions, and harness AI tools — all in one
                platform built for 30,000+ students.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link
                  href="/login"
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-indigo-deep px-8 py-3.5 text-base font-semibold text-white shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:bg-indigo-mid hover:shadow-glow-aqua sm:w-auto"
                >
                  Get Started
                  <svg className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
                <a
                  href="#features"
                  className="inline-flex w-full items-center justify-center rounded-full border border-indigo-deep/15 bg-white px-8 py-3.5 text-base font-semibold text-charcoal shadow-sm transition-all duration-300 hover:border-indigo-deep/25 sm:w-auto"
                >
                  Explore Features
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="border-y border-indigo-deep/5 bg-white py-12">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="text-center">
                  <p className="text-3xl font-bold text-indigo-deep sm:text-4xl">{s.value}</p>
                  <p className="mt-1 text-sm font-medium text-slate-muted">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl">
                Everything your school needs
              </h2>
              <p className="mt-4 text-lg text-slate-muted">
                One platform to run operations, empower staff, and delight students.
              </p>
            </div>
            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((f) => (
                <article
                  key={f.title}
                  className="group rounded-2xl border border-indigo-deep/5 bg-cool-white p-6 transition-all duration-300 hover:border-aqua/30 hover:shadow-card"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-deep to-indigo-mid text-white transition-transform duration-300 group-hover:scale-105">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={f.icon} />
                    </svg>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-charcoal">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-muted">{f.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Roles */}
        <section id="about" className="bg-mesh-hero py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl">
                Built for every role
              </h2>
              <p className="mt-4 text-lg text-slate-muted">
                A tailored experience for global admins, school admins, teachers, and students.
              </p>
            </div>
            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {roles.map((r) => (
                <Link
                  key={r.role}
                  href={r.href}
                  className="group rounded-2xl border border-indigo-deep/5 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-soft"
                >
                  <div className={`mb-4 h-1.5 w-12 rounded-full bg-gradient-to-r ${r.color}`} />
                  <h3 className="text-lg font-semibold text-charcoal">{r.role}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-muted">{r.description}</p>
                  <p className="mt-4 text-sm font-semibold text-indigo-deep group-hover:underline">
                    Sign in →
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-indigo-deep/5 bg-cool-white py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-5 sm:px-8">
          <img src={QUIZER_LOGO_SRC} alt="QuizerAI" className="h-10 w-auto max-w-[220px] object-contain" width={220} height={40} />
          <p className="text-center text-sm text-slate-muted">
            © {new Date().getFullYear()} QuizerAI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
