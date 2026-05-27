"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { toast } from "react-toastify"
import Badge, { statusBadge } from "@/components/ui/Badge"
import SearchBar from "@/components/ui/SearchBar"
import FilterTabs from "@/components/ui/FilterTabs"
import Modal from "@/components/ui/Modal"
import Button from "@/components/ui/Button"
import { schoolApi } from "@/lib/api/school"

const STATUS_FILTERS = [
  { id: "all",                  label: "All" },
  { id: "pending_verification", label: "Pending" },
  { id: "under_review",         label: "Under Review" },
  { id: "approved",             label: "Approved" },
  { id: "rejected",             label: "Rejected" },
  { id: "suspended",            label: "Suspended" },
]

/** Decide which action buttons to show based on current status */
function getActions(status) {
  switch (status) {
    case "pending_verification":
    case "under_review":
    case "draft":
      return ["approve", "reject"]
    case "approved":
    case "active":
      return ["suspend"]
    case "rejected":
    case "suspended":
      return ["approve"]
    default:
      return []
  }
}

export default function InstitutionList({ onBack }) {
  const [schools, setSchools]       = useState([])
  const [query, setQuery]           = useState("")
  const [filter, setFilter]         = useState("all")
  const [loading, setLoading]       = useState(true)
  // Modal: { school, action: "approve" | "reject" | "suspend" }
  const [actionModal, setActionModal] = useState(null)
  const [rejectReason, setRejectReason] = useState("")
  const [processing, setProcessing] = useState(false)

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const loadInstitutions = useCallback(() => {
    setLoading(true)
    schoolApi
      .list()
      .then((data) => setSchools(Array.isArray(data) ? data : []))
      .catch(() => toast.error("Failed to load institutions."))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { loadInstitutions() }, [loadInstitutions])

  // ── Client-side filter + search ────────────────────────────────────────────
  const visible = useMemo(() => {
    const q = query.toLowerCase()
    return schools.filter((s) => {
      if (filter !== "all" && s.status !== filter) return false
      if (!q) return true
      return (
        s.name.toLowerCase().includes(q) ||
        (s.code  ?? "").toLowerCase().includes(q) ||
        (s.email ?? "").toLowerCase().includes(q)
      )
    })
  }, [schools, query, filter])

  // ── Optimistically update local state after action ─────────────────────────
  function applyLocalUpdate(id, patch) {
    setSchools((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)))
  }

  // ── Action handler ─────────────────────────────────────────────────────────
  async function handleConfirm() {
    const { school, action } = actionModal
    setProcessing(true)
    try {
      let updated
      if (action === "approve") {
        updated = await schoolApi.approve(school.id)
        toast.success(`${school.name} approved and activated.`)
      } else if (action === "reject") {
        updated = await schoolApi.reject(school.id, rejectReason.trim() || null)
        toast.success(`${school.name} rejected.`)
      } else if (action === "suspend") {
        updated = await schoolApi.suspend(school.id)
        toast.success(`${school.name} suspended.`)
      }
      applyLocalUpdate(school.id, { status: updated.status, is_active: updated.is_active })
    } catch (err) {
      toast.error(err.message ?? "Action failed. Please try again.")
    } finally {
      setProcessing(false)
      setActionModal(null)
      setRejectReason("")
    }
  }

  function openModal(school, action) {
    setActionModal({ school, action })
    setRejectReason("")
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="w-full min-w-0">
      {/* Page header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
              All Institutions
            </h2>
            <span className="rounded-full bg-indigo-deep/10 px-3 py-0.5 text-sm font-semibold text-indigo-deep">
              {visible.length} {visible.length === 1 ? "institution" : "institutions"}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-muted">
            Manage, verify and moderate registered institutions.
          </p>
        </div>
        {onBack && (
          <Button variant="secondary" size="md" onClick={onBack} className="shrink-0">
            ← Back to Dashboard
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search by name, code, email…"
          id="inst-search"
          className="lg:max-w-md"
        />
        <FilterTabs tabs={STATUS_FILTERS} active={filter} onChange={setFilter} />
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-indigo-deep/5 bg-white shadow-card">
        <div className="min-w-[820px]">
          {/* Header row */}
          <div className="grid grid-cols-[minmax(0,2fr)_0.65fr_0.9fr_0.8fr_0.8fr_auto] gap-4 border-b border-indigo-deep/8 bg-cool-white/80 px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-muted">
            <div>Institution</div>
            <div>Code</div>
            <div>Email</div>
            <div>Mobile</div>
            <div>Status</div>
            <div className="text-right">Actions</div>
          </div>

          {/* Body */}
          <div className="divide-y divide-indigo-deep/5">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="grid grid-cols-[minmax(0,2fr)_0.65fr_0.9fr_0.8fr_0.8fr_auto] gap-4 px-6 py-4"
                >
                  {Array.from({ length: 6 }).map((_, j) => (
                    <div key={j} className="h-4 animate-pulse rounded-md bg-indigo-deep/8" />
                  ))}
                </div>
              ))
            ) : (
              visible.map((s) => {
                const badge   = statusBadge(s.status)
                const actions = getActions(s.status)
                return (
                  <div
                    key={s.id}
                    className="grid grid-cols-[minmax(0,2fr)_0.65fr_0.9fr_0.8fr_0.8fr_auto] gap-4 px-6 py-4 transition-colors hover:bg-indigo-deep/[0.02]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-charcoal">{s.name}</p>
                      <p className="mt-0.5 truncate text-xs text-slate-muted">{s.address || "—"}</p>
                    </div>
                    <div className="flex items-center text-sm text-charcoal">{s.code}</div>
                    <div className="flex items-center text-sm text-charcoal truncate">{s.email ?? "—"}</div>
                    <div className="flex items-center text-sm text-charcoal">{s.phone ?? "—"}</div>
                    <div className="flex items-center">
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      {actions.includes("approve") && (
                        <button
                          type="button"
                          onClick={() => openModal(s, "approve")}
                          className="rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                        >
                          Approve
                        </button>
                      )}
                      {actions.includes("reject") && (
                        <button
                          type="button"
                          onClick={() => openModal(s, "reject")}
                          className="rounded-lg bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-600 hover:text-white"
                        >
                          Reject
                        </button>
                      )}
                      {actions.includes("suspend") && (
                        <button
                          type="button"
                          onClick={() => openModal(s, "suspend")}
                          className="rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-700 transition hover:bg-amber-500 hover:text-white"
                        >
                          Suspend
                        </button>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {!loading && visible.length === 0 && (
            <div className="px-6 py-12 text-center text-sm text-slate-muted">
              No institutions match your search or filter.
            </div>
          )}
        </div>
      </div>

      {/* Action confirmation modal */}
      <Modal
        open={Boolean(actionModal)}
        onClose={() => { setActionModal(null); setRejectReason("") }}
        title={
          actionModal?.action === "approve" ? "Approve Institution"
          : actionModal?.action === "reject" ? "Reject Institution"
          : "Suspend Institution"
        }
      >
        <p className="text-sm text-slate-muted">
          {actionModal?.action === "approve" && (
            <>Approve <span className="font-semibold text-charcoal">{actionModal?.school.name}</span>? This will set the status to <strong>Approved</strong> and activate the institution.</>
          )}
          {actionModal?.action === "reject" && (
            <>Reject <span className="font-semibold text-charcoal">{actionModal?.school.name}</span>? You may optionally provide a reason.</>
          )}
          {actionModal?.action === "suspend" && (
            <>Suspend <span className="font-semibold text-charcoal">{actionModal?.school.name}</span>? The institution will be deactivated until re-approved.</>
          )}
        </p>

        {actionModal?.action === "reject" && (
          <textarea
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Reason for rejection (optional)…"
            className="mt-4 w-full resize-none rounded-xl border border-indigo-deep/15 bg-cool-white px-4 py-2.5 text-sm text-charcoal placeholder:text-slate-muted/70 focus:border-indigo-deep/40 focus:outline-none focus:ring-2 focus:ring-indigo-deep/10"
          />
        )}

        <div className="mt-6 flex gap-3">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => { setActionModal(null); setRejectReason("") }}
          >
            Cancel
          </Button>
          <Button
            variant={actionModal?.action === "approve" ? "primary" : "danger"}
            className="flex-1"
            onClick={handleConfirm}
            isLoading={processing}
          >
            {actionModal?.action === "approve" ? "Yes, Approve"
              : actionModal?.action === "reject" ? "Yes, Reject"
              : "Yes, Suspend"}
          </Button>
        </div>
      </Modal>
    </div>
  )
}
