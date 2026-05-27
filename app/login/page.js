"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { toast } from "react-toastify"
import { useAuthContext } from "@/lib/context/AuthContext"
import { authApi } from "@/lib/api/auth"
import { QUIZER_LOGO_COMBO_SRC } from "@/lib/brand"

const inputClass =
  "w-full rounded-xl border border-indigo-deep/15 bg-white px-4 py-3 text-sm text-charcoal outline-none transition focus:border-indigo-deep/40 focus:ring-2 focus:ring-indigo-deep/10 placeholder:text-slate-muted/70"

export default function LoginPage() {
  const { login } = useAuthContext()
  const searchParams = useSearchParams()
  const sessionExpired = searchParams.get("expired") === "1"

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // Password reset flow
  const [mode, setMode] = useState("login") // "login" | "forgot" | "forgot-sent"
  const [resetEmail, setResetEmail] = useState("")
  const [resetLoading, setResetLoading] = useState(false)

  async function handleLogin(e) {
    e.preventDefault()
    setIsLoading(true)
    try {
      await login(email, password)
      toast.success("Welcome back!")
    } catch (err) {
      toast.error(err.message ?? "Login failed. Please check your credentials.")
    } finally {
      setIsLoading(false)
    }
  }

  async function handleForgotPassword(e) {
    e.preventDefault()
    setResetLoading(true)
    try {
      await authApi.requestPasswordReset(resetEmail)
      setMode("forgot-sent")
    } catch {
      toast.error("Could not send reset email. Please try again.")
    } finally {
      setResetLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-mesh-hero px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <Link href="/">
            <img src={QUIZER_LOGO_COMBO_SRC} alt="QuizerAI" className="h-20 w-auto object-contain" width={220} height={80} />
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-charcoal">
            {mode === "login" ? "Sign in to QuizerAI" : "Reset your password"}
          </h1>
          <p className="mt-1 text-sm text-slate-muted">
            {mode === "login"
              ? "Enter your credentials to access your dashboard"
              : "We'll send you a secure reset link"}
          </p>
        </div>

        {/* Session-expired banner */}
        {sessionExpired && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5">
            <svg className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <p className="text-sm font-semibold text-amber-800">Your session has expired</p>
              <p className="mt-0.5 text-xs text-amber-700">Please sign in again to continue.</p>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-indigo-deep/10 bg-white p-8 shadow-card">
          {mode === "login" && (
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-charcoal">Email address</label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                  placeholder="you@school.edu"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-charcoal">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${inputClass} pr-10`}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-muted hover:text-charcoal"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setMode("forgot")}
                  className="text-sm font-medium text-indigo-deep hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-indigo-deep py-3.5 text-sm font-semibold text-white shadow-soft transition hover:bg-indigo-mid hover:shadow-glow-aqua disabled:opacity-60"
              >
                {isLoading && (
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                )}
                {isLoading ? "Signing in…" : "Sign in"}
              </button>
            </form>
          )}

          {mode === "forgot" && (
            <form onSubmit={handleForgotPassword} className="space-y-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-charcoal">Email address</label>
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className={inputClass}
                  placeholder="you@school.edu"
                />
              </div>
              <button
                type="submit"
                disabled={resetLoading}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-indigo-deep py-3.5 text-sm font-semibold text-white shadow-soft transition hover:bg-indigo-mid disabled:opacity-60"
              >
                {resetLoading ? "Sending…" : "Send reset link"}
              </button>
              <button
                type="button"
                onClick={() => setMode("login")}
                className="w-full text-center text-sm text-slate-muted hover:text-indigo-deep"
              >
                ← Back to sign in
              </button>
            </form>
          )}

          {mode === "forgot-sent" && (
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-aqua/10">
                <svg className="h-7 w-7 text-aqua" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-charcoal">Check your email</h3>
              <p className="mt-2 text-sm text-slate-muted">
                We sent a password reset link to <span className="font-medium">{resetEmail}</span>
              </p>
              <button
                type="button"
                onClick={() => setMode("login")}
                className="mt-6 w-full rounded-full border border-indigo-deep/15 py-3 text-sm font-semibold text-charcoal transition hover:bg-indigo-deep/5"
              >
                Back to sign in
              </button>
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-sm text-slate-muted">
          By signing in, you agree to QuizerAI&apos;s{" "}
          <span className="font-medium text-indigo-deep cursor-pointer">Terms of Service</span> and{" "}
          <span className="font-medium text-indigo-deep cursor-pointer">Privacy Policy</span>.
        </p>
      </div>
    </div>
  )
}
