"use client"

import { useEffect, useMemo, useState } from "react"
import { toast } from "react-toastify"
import { notificationApi } from "@/lib/api/notifications"
import { schoolApi } from "@/lib/api/school"

const AUDIENCE_OPTIONS = [
  { id: "all",     label: "All Schools" },
  { id: "paid",    label: "Approved Schools" },
  { id: "pending", label: "Pending Schools" },
]

const CHANNEL_OPTIONS = [
  { id: "email", label: "Email only" },
  { id: "sms",   label: "SMS only" },
  { id: "both",  label: "SMS + Email" },
]

const FILTERS = [
  { id: "all",       label: "All" },
  { id: "delivered", label: "Delivered" },
  { id: "scheduled", label: "Scheduled" },
  { id: "failed",    label: "Failed" },
]

const STATUS_CLASSES = {
  delivered:  "bg-emerald-100 text-emerald-700",
  scheduled:  "bg-indigo-deep/10 text-indigo-deep",
  failed:     "bg-red-100 text-red-600",
  processing: "bg-amber-100 text-amber-700",
  pending:    "bg-slate-100 text-slate-500",
}

function audienceLabel(id) {
  return AUDIENCE_OPTIONS.find((o) => o.id === id)?.label ?? id
}
function channelLabel(id) {
  return CHANNEL_OPTIONS.find((o) => o.id === id)?.label ?? id
}
function formatSentAt(dateStr) {
  if (!dateStr) return "—"
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
  }).format(new Date(dateStr))
}

// ── Inline StatCard ───────────────────────────────────────────────────────────
function StatCard({ label, value, subtext, accent, glow, icon }) {
  return (
    <article className="dashboard-fade-in relative overflow-hidden rounded-2xl border border-indigo-deep/5 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-soft sm:p-6">
      <div className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${accent} opacity-10`} aria-hidden />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-muted">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">{value}</p>
          <p className="mt-2 text-xs font-medium text-aqua">{subtext}</p>
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${accent} text-white ${glow}`}>
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">{icon}</svg>
        </div>
      </div>
    </article>
  )
}

export default function SentNotifications() {
  const [broadcasts, setBroadcasts] = useState([])
  const [loading,    setLoading]    = useState(true)
  const [sending,    setSending]    = useState(false)
  const [schoolStats, setSchoolStats] = useState({ total: 0, approved: 0, pending_verification: 0 })

  const [query,      setQuery]      = useState("")
  const [filter,     setFilter]     = useState("all")
  const [expandedId, setExpandedId] = useState(null)

  // Compose state
  const [title,    setTitle]    = useState("")
  const [message,  setMessage]  = useState("")
  const [audience, setAudience] = useState("all")
  const [channel,  setChannel]  = useState("email")

  // ── Load data ─────────────────────────────────────────────────────────────
  useEffect(() => {
    Promise.all([
      notificationApi.listBroadcasts({ limit: 100 }),
      schoolApi.stats(),
    ])
      .then(([bc, stats]) => {
        setBroadcasts(bc ?? [])
        setSchoolStats(stats ?? {})
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  // ── Summary stats ─────────────────────────────────────────────────────────
  const summary = useMemo(() => {
    const delivered  = broadcasts.filter((n) => n.status === "delivered").length
    const scheduled  = broadcasts.filter((n) => n.status === "scheduled").length
    const failed     = broadcasts.filter((n) => n.status === "failed").length
    const total_rcpt = broadcasts.reduce((s, n) => s + (n.recipient_count ?? 0), 0)
    return { delivered, scheduled, failed, total_rcpt }
  }, [broadcasts])

  // ── Filtered list ─────────────────────────────────────────────────────────
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return broadcasts.filter((n) => {
      if (filter !== "all" && n.status !== filter) return false
      if (!q) return true
      return (
        n.title.toLowerCase().includes(q) ||
        n.message.toLowerCase().includes(q) ||
        audienceLabel(n.audience).toLowerCase().includes(q)
      )
    })
  }, [broadcasts, filter, query])

  // ── Recipient preview count ───────────────────────────────────────────────
  const previewCount = useMemo(() => {
    if (audience === "paid")    return schoolStats.approved          ?? 0
    if (audience === "pending") return schoolStats.pending_verification ?? 0
    return schoolStats.total ?? 0
  }, [audience, schoolStats])

  // ── Send notification ─────────────────────────────────────────────────────
  async function handleSend(e) {
    e.preventDefault()
    if (!title.trim() || !message.trim()) return
    setSending(true)
    try {
      const bc = await notificationApi.createBroadcast({
        title:    title.trim(),
        message:  message.trim(),
        audience,
        channel,
      })
      setBroadcasts((prev) => [bc, ...prev])
      setTitle(""); setMessage(""); setAudience("all"); setChannel("email")
      toast.success(
        `Notification queued for ${bc.recipient_count} ${bc.recipient_count === 1 ? "institution" : "institutions"}!`
      )
    } catch (err) {
      toast.error(err.message ?? "Failed to send notification")
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="w-full min-w-0">
      <header className="dashboard-fade-in mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
          Sent Notifications
        </h2>
        <p className="mt-1 text-sm text-slate-muted">
          Compose messages and review delivery history for registered institutions
        </p>
      </header>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Sent"
          value={broadcasts.length}
          subtext={`${summary.total_rcpt} total recipients`}
          accent="from-indigo-deep to-indigo-mid"
          glow="shadow-[0_8px_24px_rgba(37,32,100,0.18)]"
          icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />}
        />
        <StatCard
          label="Delivered"
          value={summary.delivered}
          subtext="Successfully reached institutions"
          accent="from-aqua to-aqua-light"
          glow="shadow-glow-aqua"
          icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />}
        />
        <StatCard
          label="Scheduled"
          value={summary.scheduled}
          subtext="Queued for later delivery"
          accent="from-indigo-deep to-aqua"
          glow="shadow-[0_8px_24px_rgba(44,194,202,0.2)]"
          icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />}
        />
        <StatCard
          label="Failed"
          value={summary.failed}
          subtext="Needs resend or review"
          accent="from-charcoal to-indigo-deep"
          glow="shadow-[0_8px_24px_rgba(21,20,20,0.15)]"
          icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />}
        />
      </div>

      {/* Compose form */}
      <form
        onSubmit={handleSend}
        className="dashboard-fade-in mt-6 rounded-2xl border border-indigo-deep/5 bg-white p-5 shadow-card sm:p-6"
      >
        <h3 className="text-lg font-semibold text-charcoal">Compose notification</h3>
        <p className="mt-1 text-sm text-slate-muted">
          Send email alerts to institutions in your network
        </p>

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <div className="space-y-5">
            <div>
              <label htmlFor="notif-title" className="mb-1.5 block text-sm font-medium text-charcoal">
                Title
              </label>
              <input
                id="notif-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Payment reminder"
                required
                className="w-full rounded-xl border border-indigo-deep/10 bg-cool-white/50 px-4 py-2.5 text-sm text-charcoal placeholder:text-slate-muted/80 focus:border-indigo-deep/30 focus:outline-none focus:ring-2 focus:ring-indigo-deep/20"
              />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="notif-audience" className="mb-1.5 block text-sm font-medium text-charcoal">
                  Send to
                </label>
                <select
                  id="notif-audience"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className="w-full rounded-xl border border-indigo-deep/10 bg-cool-white/50 px-4 py-2.5 text-sm text-charcoal focus:border-indigo-deep/30 focus:outline-none focus:ring-2 focus:ring-indigo-deep/20"
                >
                  {AUDIENCE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="notif-channel" className="mb-1.5 block text-sm font-medium text-charcoal">
                  Channel
                </label>
                <select
                  id="notif-channel"
                  value={channel}
                  onChange={(e) => setChannel(e.target.value)}
                  className="w-full rounded-xl border border-indigo-deep/10 bg-cool-white/50 px-4 py-2.5 text-sm text-charcoal focus:border-indigo-deep/30 focus:outline-none focus:ring-2 focus:ring-indigo-deep/20"
                >
                  {CHANNEL_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <p className="text-xs text-slate-muted">
              Will reach{" "}
              <span className="font-semibold text-indigo-deep">
                {previewCount} {previewCount === 1 ? "institution" : "institutions"}
              </span>{" "}
              ({audienceLabel(audience)})
            </p>
          </div>

          <div className="flex flex-col">
            <label htmlFor="notif-message" className="mb-1.5 block text-sm font-medium text-charcoal">
              Message
            </label>
            <textarea
              id="notif-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your notification message…"
              required
              rows={6}
              className="min-h-[140px] flex-1 resize-y rounded-xl border border-indigo-deep/10 bg-cool-white/50 px-4 py-2.5 text-sm text-charcoal placeholder:text-slate-muted/80 focus:border-indigo-deep/30 focus:outline-none focus:ring-2 focus:ring-indigo-deep/20"
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-indigo-deep/8 pt-5">
          <button
            type="button"
            onClick={() => { setTitle(""); setMessage(""); setAudience("all"); setChannel("email") }}
            className="rounded-xl border border-indigo-deep/15 bg-white px-5 py-2.5 text-sm font-semibold text-charcoal transition hover:bg-indigo-deep/5"
          >
            Clear
          </button>
          <button
            type="submit"
            disabled={sending}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-deep px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:bg-indigo-mid disabled:opacity-60"
          >
            {sending ? (
              <>
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Sending…
              </>
            ) : (
              <>
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
                Send notification
              </>
            )}
          </button>
        </div>
      </form>

      {/* History */}
      <div className="dashboard-fade-in mt-8 mb-4">
        <h3 className="text-lg font-semibold text-charcoal">Notification history</h3>
        <p className="mt-1 text-sm text-slate-muted">Past and scheduled messages sent from this portal</p>
      </div>

      {/* Filter bar */}
      <div className="dashboard-fade-in flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <label htmlFor="notif-search" className="sr-only">Search notifications</label>
          <svg className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            id="notif-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title or message…"
            className="w-full rounded-xl border border-indigo-deep/10 bg-white py-2.5 pl-10 pr-4 text-sm text-charcoal shadow-card placeholder:text-slate-muted/80 focus:border-indigo-deep/30 focus:outline-none focus:ring-2 focus:ring-indigo-deep/20"
          />
        </div>
        <div className="flex w-full flex-wrap gap-2 rounded-xl bg-cool-white p-1 ring-1 ring-indigo-deep/10 lg:w-auto">
          {FILTERS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 sm:flex-none ${
                filter === tab.id
                  ? "bg-indigo-deep text-white shadow-soft"
                  : "text-charcoal/70 hover:text-indigo-deep"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* History table */}
      <div className="dashboard-fade-in mt-6 overflow-x-auto rounded-2xl border border-indigo-deep/5 bg-white shadow-card">
        <div className="min-w-[800px]">
          <div className="grid grid-cols-[minmax(0,1.4fr)_1fr_0.7fr_0.8fr_0.7fr_auto] gap-4 border-b border-indigo-deep/8 bg-cool-white/80 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-muted sm:px-6">
            <div>Title</div>
            <div>Audience</div>
            <div>Recipients</div>
            <div>Channel</div>
            <div>Status</div>
            <div className="text-right">Sent</div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <svg className="h-6 w-6 animate-spin text-indigo-deep" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            </div>
          ) : (
            <div className="divide-y divide-indigo-deep/5">
              {visible.map((item) => {
                const isOpen = expandedId === item.id
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : item.id)}
                      className="grid w-full grid-cols-[minmax(0,1.4fr)_1fr_0.7fr_0.8fr_0.7fr_auto] gap-4 px-4 py-4 text-left align-middle transition-colors hover:bg-indigo-deep/[0.02] sm:px-6"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-charcoal">{item.title}</p>
                        <p className="mt-0.5 truncate text-xs text-slate-muted">{item.message}</p>
                      </div>
                      <div className="flex items-center text-sm text-charcoal">{audienceLabel(item.audience)}</div>
                      <div className="flex items-center text-sm tabular-nums text-charcoal">{item.recipient_count ?? 0}</div>
                      <div className="flex items-center text-sm text-charcoal">{channelLabel(item.channel)}</div>
                      <div className="flex items-center">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${STATUS_CLASSES[item.status] ?? "bg-slate-100 text-slate-500"}`}>
                          {item.status}
                        </span>
                      </div>
                      <div className="flex items-center justify-end gap-2 text-sm text-slate-muted">
                        <span className="hidden sm:inline">{formatSentAt(item.sent_at ?? item.created_at)}</span>
                        <svg
                          className={`h-4 w-4 shrink-0 text-indigo-deep transition-transform ${isOpen ? "rotate-180" : ""}`}
                          fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </button>

                    {isOpen && (
                      <div className="border-t border-indigo-deep/5 bg-cool-white/40 px-4 py-4 sm:px-6">
                        <p className="text-sm leading-relaxed text-charcoal">{item.message}</p>
                        <div className="mt-3 flex flex-wrap gap-3">
                          <p className="text-xs text-slate-muted">
                            Sent: {formatSentAt(item.sent_at ?? item.created_at)}
                          </p>
                          {item.error_message && (
                            <p className="text-xs text-red-500">{item.error_message}</p>
                          )}
                          {item.status === "failed" && (
                            <button
                              type="button"
                              onClick={() => toast.info("Resend not yet supported via UI — use the API.")}
                              className="rounded-lg bg-indigo-deep/10 px-3 py-1.5 text-xs font-semibold text-indigo-deep transition hover:bg-indigo-deep hover:text-white"
                            >
                              Resend
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {!loading && visible.length === 0 && (
            <div className="px-6 py-12 text-center text-sm text-slate-muted">
              No notifications match your search or filter.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
