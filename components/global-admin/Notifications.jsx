"use client"

import { useMemo, useState } from "react"
import { toast } from "react-toastify"
import StatCard from "@/components/ui/StatCard"
import Badge, { statusBadge } from "@/components/ui/Badge"
import SearchBar from "@/components/ui/SearchBar"
import FilterTabs from "@/components/ui/FilterTabs"
import { Select } from "@/components/ui/Input"
import { formatDateTime } from "@/lib/utils"

const INITIAL_NOTIFS = [
  { id: 1, title: "Payment Reminder — April", message: "Your subscription payment is due on April 15th. Please ensure timely payment.", audience: "pending", recipients: 62, channel: "both", status: "delivered", sentAt: "2026-04-01T09:00:00Z" },
  { id: 2, title: "Platform Update v2.5", message: "We've launched new AI quiz features. Log in to explore!", audience: "all", recipients: 248, channel: "email", status: "delivered", sentAt: "2026-03-28T14:30:00Z" },
  { id: 3, title: "Maintenance Window", message: "Scheduled maintenance on March 25 from 2–4 AM IST.", audience: "all", recipients: 248, channel: "sms", status: "scheduled", sentAt: "2026-03-24T20:00:00Z" },
]

const AUDIENCE_OPTIONS = [
  { id: "all", label: "All Institutions" },
  { id: "paid", label: "Paid Institutions" },
  { id: "pending", label: "Pending Payment" },
]
const CHANNEL_OPTIONS = [
  { id: "both", label: "SMS + Email" },
  { id: "email", label: "Email only" },
  { id: "sms", label: "SMS only" },
]
const FILTERS = [
  { id: "all", label: "All" },
  { id: "delivered", label: "Delivered" },
  { id: "scheduled", label: "Scheduled" },
  { id: "failed", label: "Failed" },
]

const audienceLabel = (a) => AUDIENCE_OPTIONS.find((o) => o.id === a)?.label ?? a
const channelLabel = (c) => CHANNEL_OPTIONS.find((o) => o.id === c)?.label ?? c

export default function Notifications() {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFS)
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState("all")
  const [expandedId, setExpandedId] = useState(null)
  const [title, setTitle] = useState("")
  const [message, setMessage] = useState("")
  const [audience, setAudience] = useState("all")
  const [channel, setChannel] = useState("both")

  const summary = useMemo(() => {
    const d = notifications.filter((n) => n.status === "delivered").length
    const s = notifications.filter((n) => n.status === "scheduled").length
    const f = notifications.filter((n) => n.status === "failed").length
    return { d, s, f, total: notifications.length }
  }, [notifications])

  const visible = useMemo(() => {
    const q = query.toLowerCase()
    return notifications.filter((n) => {
      if (filter !== "all" && n.status !== filter) return false
      return !q || n.title.toLowerCase().includes(q) || n.message.toLowerCase().includes(q)
    })
  }, [notifications, query, filter])

  function handleSend(e) {
    e.preventDefault()
    if (!title.trim() || !message.trim()) return
    const entry = { id: Date.now(), title: title.trim(), message: message.trim(), audience, recipients: audience === "all" ? 248 : audience === "paid" ? 186 : 62, channel, status: "delivered", sentAt: new Date().toISOString() }
    setNotifications((p) => [entry, ...p])
    setTitle(""); setMessage(""); setAudience("all"); setChannel("both")
    toast.success(`Notification sent to ${entry.recipients} institutions!`)
  }

  return (
    <div className="w-full min-w-0">
      <header className="dashboard-fade-in mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">Notifications</h2>
        <p className="mt-1 text-sm text-slate-muted">Compose and track messages sent to institutions</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Sent" value={summary.total} subtext="All time" accent="from-indigo-deep to-indigo-mid" glow="shadow-[0_8px_24px_rgba(37,32,100,0.18)]" icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />} />
        <StatCard label="Delivered" value={summary.d} subtext="Successfully reached" accent="from-aqua to-aqua-light" glow="shadow-glow-aqua" icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />} />
        <StatCard label="Scheduled" value={summary.s} subtext="Queued for later" accent="from-indigo-deep to-aqua" glow="shadow-[0_8px_24px_rgba(44,194,202,0.2)]" icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />} />
        <StatCard label="Failed" value={summary.f} subtext="Needs resend" accent="from-charcoal to-indigo-deep" glow="shadow-[0_8px_24px_rgba(21,20,20,0.15)]" icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />} />
      </div>

      <form onSubmit={handleSend} className="dashboard-fade-in mt-6 rounded-2xl border border-indigo-deep/5 bg-white p-5 shadow-card sm:p-6">
        <h3 className="text-lg font-semibold text-charcoal">Compose Notification</h3>
        <p className="mt-1 text-sm text-slate-muted">Send SMS or email alerts to your institution network</p>
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <div className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-charcoal">Title</label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Payment reminder" required className="w-full rounded-xl border border-indigo-deep/10 bg-cool-white/50 px-4 py-2.5 text-sm text-charcoal placeholder:text-slate-muted/80 focus:border-indigo-deep/30 focus:outline-none focus:ring-2 focus:ring-indigo-deep/20" />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-charcoal">Send to</label>
                <select value={audience} onChange={(e) => setAudience(e.target.value)} className="w-full rounded-xl border border-indigo-deep/10 bg-cool-white/50 px-4 py-2.5 text-sm text-charcoal focus:border-indigo-deep/30 focus:outline-none focus:ring-2 focus:ring-indigo-deep/20">
                  {AUDIENCE_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-charcoal">Channel</label>
                <select value={channel} onChange={(e) => setChannel(e.target.value)} className="w-full rounded-xl border border-indigo-deep/10 bg-cool-white/50 px-4 py-2.5 text-sm text-charcoal focus:border-indigo-deep/30 focus:outline-none focus:ring-2 focus:ring-indigo-deep/20">
                  {CHANNEL_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                </select>
              </div>
            </div>
          </div>
          <div className="flex flex-col">
            <label className="mb-1.5 block text-sm font-medium text-charcoal">Message</label>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Write your notification message…" required rows={6} className="min-h-[140px] flex-1 resize-y rounded-xl border border-indigo-deep/10 bg-cool-white/50 px-4 py-2.5 text-sm text-charcoal placeholder:text-slate-muted/80 focus:border-indigo-deep/30 focus:outline-none focus:ring-2 focus:ring-indigo-deep/20" />
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-indigo-deep/8 pt-5">
          <button type="button" onClick={() => { setTitle(""); setMessage(""); setAudience("all"); setChannel("both") }} className="rounded-xl border border-indigo-deep/15 bg-white px-5 py-2.5 text-sm font-semibold text-charcoal transition hover:bg-indigo-deep/5">Clear</button>
          <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-indigo-deep px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:bg-indigo-mid">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
            Send notification
          </button>
        </div>
      </form>

      <div className="mt-8">
        <h3 className="text-lg font-semibold text-charcoal">Notification History</h3>
        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="lg:max-w-md w-full"><SearchBar value={query} onChange={setQuery} placeholder="Search title or message…" /></div>
          <FilterTabs tabs={FILTERS} active={filter} onChange={setFilter} />
        </div>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-indigo-deep/5 bg-white shadow-card">
          <div className="min-w-[700px]">
            <div className="grid grid-cols-[minmax(0,1.5fr)_0.9fr_0.7fr_0.7fr_auto] gap-4 border-b border-indigo-deep/8 bg-cool-white/80 px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-muted">
              <div>Title</div><div>Audience</div><div>Recipients</div><div>Status</div><div className="text-right">Sent</div>
            </div>
            <div className="divide-y divide-indigo-deep/5">
              {visible.map((n) => {
                const b = statusBadge(n.status)
                const isOpen = expandedId === n.id
                return (
                  <div key={n.id}>
                    <button type="button" onClick={() => setExpandedId(isOpen ? null : n.id)} className="grid w-full grid-cols-[minmax(0,1.5fr)_0.9fr_0.7fr_0.7fr_auto] gap-4 px-6 py-4 text-left transition-colors hover:bg-indigo-deep/[0.02]">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-charcoal">{n.title}</p>
                        <p className="mt-0.5 truncate text-xs text-slate-muted">{n.message}</p>
                      </div>
                      <div className="flex items-center text-sm text-charcoal">{audienceLabel(n.audience)}</div>
                      <div className="flex items-center text-sm tabular-nums text-charcoal">{n.recipients}</div>
                      <div className="flex items-center"><Badge variant={b.variant}>{b.label}</Badge></div>
                      <div className="flex items-center justify-end gap-2 text-sm text-slate-muted">
                        <span className="hidden sm:inline">{formatDateTime(n.sentAt)}</span>
                        <svg className={`h-4 w-4 shrink-0 text-indigo-deep transition-transform ${isOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                      </div>
                    </button>
                    {isOpen && (
                      <div className="border-t border-indigo-deep/5 bg-cool-white/40 px-6 py-4">
                        <p className="text-sm leading-relaxed text-charcoal">{n.message}</p>
                        <p className="mt-2 text-xs text-slate-muted">Channel: {channelLabel(n.channel)} · {formatDateTime(n.sentAt)}</p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
            {visible.length === 0 && <div className="px-6 py-12 text-center text-sm text-slate-muted">No notifications match your search.</div>}
          </div>
        </div>
      </div>
    </div>
  )
}
