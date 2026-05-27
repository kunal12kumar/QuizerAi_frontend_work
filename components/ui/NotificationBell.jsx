"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { notificationApi } from "@/lib/api/notifications"

// ── Icon paths per notification type ─────────────────────────────────────────
const TYPE_ICON = {
  school_registration:
    "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
  school_status_change:
    "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  broadcast:
    "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9",
  system:
    "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
}

// ── Priority dot colours ──────────────────────────────────────────────────────
const PRIORITY_DOT = {
  critical: "bg-red-500",
  high:     "bg-orange-400",
  medium:   "bg-indigo-deep",
  low:      "bg-slate-400",
}

function timeAgo(dateStr) {
  if (!dateStr) return ""
  const secs = (Date.now() - new Date(dateStr).getTime()) / 1000
  if (secs < 60)    return "just now"
  if (secs < 3600)  return `${Math.floor(secs / 60)}m ago`
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`
  return `${Math.floor(secs / 86400)}d ago`
}

export default function NotificationBell() {
  const [open,    setOpen]    = useState(false)
  const [notifs,  setNotifs]  = useState([])
  const [unread,  setUnread]  = useState(0)
  const [loading, setLoading] = useState(true)
  const panelRef              = useRef(null)

  // ── Fetch from REST API ───────────────────────────────────────────────────
  const fetchAll = useCallback(async () => {
    try {
      const [list, countData] = await Promise.all([
        notificationApi.list({ limit: 25 }),
        notificationApi.unreadCount(),
      ])
      setNotifs(Array.isArray(list) ? list : [])
      setUnread(countData?.unread_count ?? 0)
    } catch {
      /* Graceful fail — backend may not be running */
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  // ── WebSocket for real-time push ──────────────────────────────────────────
  useEffect(() => {
    const url = notificationApi.wsUrl()
    if (!url) return

    let ws
    let pingTimer
    let reconnectTimer

    const connect = () => {
      try {
        ws = new WebSocket(url)

        ws.onopen = () => {
          pingTimer = setInterval(() => {
            if (ws.readyState === WebSocket.OPEN) ws.send("ping")
          }, 25_000)
        }

        ws.onmessage = (e) => {
          try {
            const msg = JSON.parse(e.data)
            if (msg.type === "unread_count") {
              setUnread(msg.count)
            } else if (msg.type === "notification") {
              // Prepend new notification and bump unread count
              setNotifs((prev) => [
                {
                  id:                msg.id,
                  title:             msg.title,
                  body:              msg.body,
                  notification_type: msg.notification_type,
                  priority:          msg.priority,
                  is_read:           false,
                  created_at:        msg.created_at,
                },
                ...prev,
              ].slice(0, 25))
              setUnread((c) => c + 1)
            }
          } catch { /* ignore malformed */ }
        }

        ws.onclose = () => {
          clearInterval(pingTimer)
          reconnectTimer = setTimeout(connect, 5_000)
        }

        ws.onerror = () => ws.close()
      } catch { /* ignore connection errors */ }
    }

    connect()

    return () => {
      clearInterval(pingTimer)
      clearTimeout(reconnectTimer)
      ws?.close()
    }
  }, [])

  // ── Close panel on outside click ─────────────────────────────────────────
  useEffect(() => {
    if (!open) return
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [open])

  // ── Mark one read ─────────────────────────────────────────────────────────
  const handleRead = async (n) => {
    if (n.is_read) return
    try {
      await notificationApi.markRead(n.id)
      setNotifs((prev) => prev.map((x) => x.id === n.id ? { ...x, is_read: true } : x))
      setUnread((c) => Math.max(0, c - 1))
    } catch { /* ignore */ }
  }

  // ── Mark all read ─────────────────────────────────────────────────────────
  const handleReadAll = async () => {
    try {
      await notificationApi.markAllRead()
      setNotifs((prev) => prev.map((x) => ({ ...x, is_read: true })))
      setUnread(0)
    } catch { /* ignore */ }
  }

  const iconPath = TYPE_ICON

  return (
    <div className="relative" ref={panelRef}>
      {/* ── Bell button ───────────────────────────────────────────────────── */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications${unread > 0 ? ` — ${unread} unread` : ""}`}
        className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-deep/10 bg-white text-charcoal/70 shadow-card transition-all hover:border-indigo-deep/25 hover:bg-indigo-deep/5 hover:text-indigo-deep focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-deep/30"
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unread > 0 && (
          <span
            aria-hidden
            className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white"
          >
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      {/* ── Dropdown panel ───────────────────────────────────────────────── */}
      {open && (
        <div className="absolute right-0 top-11 z-50 w-80 overflow-hidden rounded-2xl border border-indigo-deep/10 bg-white shadow-[0_20px_48px_rgba(37,32,100,0.16)] sm:w-96">

          {/* Header */}
          <div className="flex items-center justify-between border-b border-indigo-deep/8 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-charcoal">Notifications</p>
              {unread > 0 && (
                <p className="text-xs text-slate-muted">{unread} unread</p>
              )}
            </div>
            <div className="flex items-center gap-3">
              {unread > 0 && (
                <button
                  type="button"
                  onClick={handleReadAll}
                  className="text-xs font-medium text-indigo-deep transition hover:underline"
                >
                  Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={fetchAll}
                title="Refresh"
                className="rounded-lg p-1 text-slate-muted transition hover:text-indigo-deep"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            </div>
          </div>

          {/* List */}
          <div className="max-h-96 divide-y divide-indigo-deep/5 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-10">
                <svg className="h-5 w-5 animate-spin text-indigo-deep" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
              </div>
            ) : notifs.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <svg className="mx-auto h-10 w-10 text-slate-muted/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.25} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                <p className="mt-3 text-sm text-slate-muted">No notifications yet</p>
                <p className="mt-0.5 text-xs text-slate-muted/60">
                  They'll appear here when something happens.
                </p>
              </div>
            ) : (
              notifs.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => handleRead(n)}
                  className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors ${
                    n.is_read
                      ? "bg-white hover:bg-slate-50"
                      : "bg-indigo-deep/[0.03] hover:bg-indigo-deep/[0.06]"
                  }`}
                >
                  {/* Type icon */}
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      n.is_read ? "bg-slate-100" : "bg-indigo-deep/10"
                    }`}
                  >
                    <svg
                      className={`h-4 w-4 ${n.is_read ? "text-slate-400" : "text-indigo-deep"}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      aria-hidden
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d={iconPath[n.notification_type] ?? iconPath.system}
                      />
                    </svg>
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-medium leading-tight ${
                        n.is_read ? "text-charcoal/60" : "text-charcoal"
                      }`}
                    >
                      {n.title}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-muted">
                      {n.body}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-muted/50">
                      {timeAgo(n.created_at)}
                    </p>
                  </div>

                  {/* Unread indicator */}
                  {!n.is_read && (
                    <div
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        PRIORITY_DOT[n.priority] ?? "bg-indigo-deep"
                      }`}
                      aria-label="Unread"
                    />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
