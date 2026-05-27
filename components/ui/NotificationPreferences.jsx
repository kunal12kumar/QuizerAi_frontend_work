"use client"

import { useEffect, useState } from "react"
import { notificationApi } from "@/lib/api/notifications"

// ── Toggle row ────────────────────────────────────────────────────────────────
function Toggle({ label, description, checked, onChange, disabled }) {
  return (
    <div className="flex items-start justify-between gap-4 py-4">
      <div className="min-w-0">
        <p className="text-sm font-medium text-charcoal">{label}</p>
        {description && (
          <p className="mt-0.5 text-xs text-slate-muted">{description}</p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-deep/40 disabled:opacity-40 ${
          checked ? "bg-indigo-deep" : "bg-slate-200"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function NotificationPreferences() {
  const [prefs,   setPrefs]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving,  setSaving]  = useState(false)
  const [saved,   setSaved]   = useState(false)
  const [error,   setError]   = useState(null)

  // ── Load preferences ────────────────────────────────────────────────────
  useEffect(() => {
    notificationApi.getPreferences()
      .then(setPrefs)
      .catch(() => setError("Could not load preferences."))
      .finally(() => setLoading(false))
  }, [])

  // ── Update a single field optimistically ───────────────────────────────
  const update = (field) => async (value) => {
    const prev = prefs
    const next = { ...prefs, [field]: value }
    setPrefs(next)
    setSaved(false)
    setSaving(true)
    try {
      const updated = await notificationApi.updatePreferences({ [field]: value })
      setPrefs(updated)
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch {
      setPrefs(prev)
      setError("Failed to save. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-6 text-sm text-slate-muted">
        <svg className="h-4 w-4 animate-spin text-indigo-deep" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
        Loading preferences…
      </div>
    )
  }

  if (error && !prefs) {
    return (
      <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
        {error}
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-indigo-deep/8 bg-white p-5 shadow-card sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-charcoal">Notification preferences</h3>
          <p className="mt-0.5 text-xs text-slate-muted">
            Choose which channels and digests you want to receive.
          </p>
        </div>
        {saving && (
          <span className="flex items-center gap-1.5 text-xs text-slate-muted">
            <svg className="h-3 w-3 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            Saving…
          </span>
        )}
        {saved && !saving && (
          <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Saved
          </span>
        )}
      </div>

      {/* Toggles */}
      <div className="mt-4 divide-y divide-indigo-deep/5">
        <Toggle
          label="In-app notifications"
          description="Show the bell badge and notification dropdown inside the dashboard."
          checked={prefs?.in_app_enabled ?? true}
          onChange={update("in_app_enabled")}
          disabled={saving}
        />
        <Toggle
          label="Email notifications"
          description="Receive important alerts and updates at your registered email address."
          checked={prefs?.email_enabled ?? true}
          onChange={update("email_enabled")}
          disabled={saving}
        />
        <Toggle
          label="Push notifications"
          description="Receive browser push alerts even when the dashboard is not open."
          checked={prefs?.push_enabled ?? false}
          onChange={update("push_enabled")}
          disabled={saving}
        />
        <Toggle
          label="Daily digest email"
          description="Instead of individual emails, get a once-daily summary of all activity."
          checked={prefs?.digest_enabled ?? false}
          onChange={update("digest_enabled")}
          disabled={saving}
        />
      </div>

      {error && prefs && (
        <p className="mt-3 text-xs text-red-500">{error}</p>
      )}
    </div>
  )
}
