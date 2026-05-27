"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { toast } from "react-toastify"
import Badge, { statusBadge } from "@/components/ui/Badge"
import Modal from "@/components/ui/Modal"
import { schoolApi } from "@/lib/api/school"

// ── Constants ─────────────────────────────────────────────────────────────────
const STATUS_FILTERS = [
  { id: "all",                  label: "All" },
  { id: "pending_verification", label: "Pending" },
  { id: "under_review",         label: "Under Review" },
  { id: "approved",             label: "Approved" },
  { id: "rejected",             label: "Rejected" },
  { id: "suspended",            label: "Suspended" },
]

const TYPE_LABELS = {
  school:   "School",
  coaching: "Coaching Centre",
  college:  "College",
  academy:  "Academy",
}

const BOARD_LABELS = {
  cbse:        "CBSE",
  icse:        "ICSE",
  state_board: "State Board",
  ib:          "IB",
  cambridge:   "Cambridge",
  other:       "Other",
}

const LEGAL_LABELS = {
  trust:      "Trust",
  society:    "Society",
  pvt_ltd:    "Private Limited",
  ngo:        "NGO",
  government: "Government Body",
}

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

// ── Detail Drawer ─────────────────────────────────────────────────────────────
function InfoRow({ label, value, mono = false }) {
  if (!value && value !== 0 && value !== false) return (
    <div className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-start sm:gap-4">
      <span className="w-full shrink-0 text-xs font-medium text-slate-muted sm:w-44">{label}</span>
      <span className="text-sm text-slate-muted/60">—</span>
    </div>
  )
  return (
    <div className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-start sm:gap-4">
      <span className="w-full shrink-0 text-xs font-medium text-slate-muted sm:w-44">{label}</span>
      <span className={`break-all text-sm font-medium text-charcoal ${mono ? "font-mono" : ""}`}>
        {String(value)}
      </span>
    </div>
  )
}

function DrawerSection({ title, children }) {
  return (
    <div className="border-b border-indigo-deep/8 pb-5 last:border-0 last:pb-0">
      <h4 className="mb-3 text-[11px] font-bold uppercase tracking-widest text-indigo-deep/60">
        {title}
      </h4>
      <div className="space-y-3">{children}</div>
    </div>
  )
}

function DetailDrawer({ school, onClose, onAction, onDelete }) {
  if (!school) return null

  const badge   = statusBadge(school.status)
  const actions = getActions(school.status)

  // Trap focus / close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose() }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [onClose])

  // Prevent body scroll while open
  useEffect(() => {
    document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = "" }
  }, [])

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-charcoal/30 backdrop-blur-[2px] transition-opacity duration-300"
        aria-hidden
        onClick={onClose}
      />

      {/* Drawer panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Details for ${school.name}`}
        className="fixed right-0 top-0 z-50 flex h-full w-full max-w-lg flex-col bg-white shadow-[−8px_0_40px_rgba(37,32,100,0.14)] animate-[slideInRight_0.28s_cubic-bezier(0.25,0.46,0.45,0.94)_both]"
      >
        {/* ── Drawer header ──────────────────────────────────────────────── */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-indigo-deep/8 px-6 py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-lg font-bold text-charcoal">{school.name}</h3>
              <Badge variant={badge.variant}>{badge.label}</Badge>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="rounded-md bg-indigo-deep/8 px-2 py-0.5 font-mono text-xs font-semibold text-indigo-deep">
                {school.code}
              </span>
              {school.institution_type && (
                <span className="text-xs text-slate-muted">
                  {TYPE_LABELS[school.institution_type] ?? school.institution_type}
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details panel"
            className="mt-0.5 shrink-0 rounded-lg p-1.5 text-slate-muted transition hover:bg-indigo-deep/8 hover:text-charcoal"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* ── Scrollable body ────────────────────────────────────────────── */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">

          {/* Basic Information */}
          <DrawerSection title="Basic Information">
            <InfoRow label="Board Affiliation"     value={BOARD_LABELS[school.board_affiliation] ?? school.board_affiliation} />
            <InfoRow label="Registration Number"   value={school.registration_number} mono />
            <InfoRow label="Affiliation Number"    value={school.affiliation_number} mono />
            <InfoRow label="UDISE Code"             value={school.udise_code} mono />
            <InfoRow label="Year Established"      value={school.year_established} />
            <InfoRow label="Official Website"      value={school.official_website} />
            <InfoRow label="Total Students"        value={school.total_students} />
            <InfoRow label="Total Teachers"        value={school.total_teachers} />
          </DrawerSection>

          {/* Contact Details */}
          <DrawerSection title="Contact Details">
            <InfoRow label="Official Email"          value={school.official_email} />
            <InfoRow label="Primary Contact Name"    value={school.primary_contact_name} />
            <InfoRow label="Primary Contact Mobile"  value={school.primary_contact_mobile} />
            <InfoRow label="Primary Contact Email"   value={school.primary_contact_email} />
            {school.primary_contact_whatsapp && (
              <InfoRow label="WhatsApp"              value={school.primary_contact_whatsapp} />
            )}
          </DrawerSection>

          {/* Principal */}
          {(school.principal_name || school.principal_mobile || school.principal_email) && (
            <DrawerSection title="Principal">
              <InfoRow label="Name"   value={school.principal_name} />
              <InfoRow label="Mobile" value={school.principal_mobile} />
              <InfoRow label="Email"  value={school.principal_email} />
            </DrawerSection>
          )}

          {/* Address */}
          {(school.address_line1 || school.city || school.state) && (
            <DrawerSection title="Address">
              <InfoRow label="Address Line 1" value={school.address_line1} />
              <InfoRow label="Address Line 2" value={school.address_line2} />
              <InfoRow label="City"           value={school.city} />
              <InfoRow label="District"       value={school.district} />
              <InfoRow label="State"          value={school.state} />
              <InfoRow label="Pincode"        value={school.pincode} mono />
              <InfoRow label="Country"        value={school.country} />
            </DrawerSection>
          )}

          {/* Legal Entity */}
          {(school.legal_entity_type || school.pan_number || school.gst_number) && (
            <DrawerSection title="Legal Entity">
              <InfoRow label="Entity Type"              value={LEGAL_LABELS[school.legal_entity_type] ?? school.legal_entity_type} />
              <InfoRow label="Entity Name"              value={school.legal_entity_name} />
              <InfoRow label="PAN Number"               value={school.pan_number} mono />
              <InfoRow label="GST Number"               value={school.gst_number} mono />
              <InfoRow label="Authorized Signatory"     value={school.authorized_signatory_name} />
              <InfoRow label="Signatory Designation"    value={school.authorized_signatory_designation} />
            </DrawerSection>
          )}

          {/* Billing */}
          {(school.billing_contact_person || school.billing_email || school.billing_address) && (
            <DrawerSection title="Billing & Payment">
              <InfoRow label="Billing Contact"      value={school.billing_contact_person} />
              <InfoRow label="Billing Email"        value={school.billing_email} />
              <InfoRow label="Billing Mobile"       value={school.billing_mobile} />
              <InfoRow label="Billing Address"      value={school.billing_address} />
              <InfoRow
                label="PO Required"
                value={school.purchase_order_required === true ? "Yes" : "No"}
              />
            </DrawerSection>
          )}

          {/* System */}
          <DrawerSection title="System">
            <InfoRow label="Institution ID" value={`#${school.id}`} mono />
            <InfoRow label="Registered On"  value={school.created_at ? new Date(school.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : null} />
            <InfoRow label="Active"         value={school.is_active ? "Yes" : "No"} />
            {school.admin_notes && (
              <InfoRow label="Admin Notes" value={school.admin_notes} />
            )}
          </DrawerSection>

        </div>

        {/* ── Footer — status actions + delete ──────────────────────────── */}
        <div className="shrink-0 border-t border-indigo-deep/8 bg-cool-white/60 px-6 py-4 space-y-4">
          {/* Status actions (only when applicable) */}
          {actions.length > 0 && (
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-muted">
                Actions
              </p>
              <div className="flex flex-wrap gap-2">
                {actions.includes("approve") && (
                  <button
                    type="button"
                    onClick={() => { onClose(); onAction(school, "approve") }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:bg-emerald-700"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Approve
                  </button>
                )}
                {actions.includes("reject") && (
                  <button
                    type="button"
                    onClick={() => { onClose(); onAction(school, "reject") }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:bg-red-700"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Reject
                  </button>
                )}
                {actions.includes("suspend") && (
                  <button
                    type="button"
                    onClick={() => { onClose(); onAction(school, "suspend") }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:bg-amber-600"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                    </svg>
                    Suspend
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Delete — always available, visually separated */}
          <div className={actions.length > 0 ? "border-t border-red-100 pt-4" : ""}>
            <button
              type="button"
              onClick={() => { onClose(); onDelete(school) }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:border-red-600 hover:bg-red-600 hover:text-white"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Delete Institution
            </button>
          </div>
        </div>
      </aside>

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0.6; }
          to   { transform: translateX(0);    opacity: 1; }
        }
      `}</style>
    </>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function ViewAllSchools({ onBack }) {
  const [schools, setSchools]             = useState([])
  const [query, setQuery]                 = useState("")
  const [filter, setFilter]               = useState("all")
  const [loading, setLoading]             = useState(true)
  // Detail drawer
  const [drawerSchool, setDrawerSchool]   = useState(null)
  // Status-action modal (approve / reject / suspend)
  const [actionModal, setActionModal]     = useState(null) // { school, action }
  const [rejectReason, setRejectReason]   = useState("")
  const [processing, setProcessing]       = useState(false)
  // Delete modal
  const [deleteTarget, setDeleteTarget]   = useState(null) // school object
  const [deleting, setDeleting]           = useState(false)

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const loadSchools = useCallback(() => {
    setLoading(true)
    schoolApi
      .list()
      .then((data) => setSchools(Array.isArray(data) ? data : []))
      .catch(() => toast.error("Failed to load institutions."))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { loadSchools() }, [loadSchools])

  // ── Client-side filter + search ────────────────────────────────────────────
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return schools.filter((s) => {
      if (filter !== "all" && s.status !== filter) return false
      if (!q) return true
      return (
        s.name.toLowerCase().includes(q) ||
        (s.address ?? "").toLowerCase().includes(q) ||
        (s.code    ?? "").toLowerCase().includes(q) ||
        (s.email   ?? "").toLowerCase().includes(q) ||
        (s.phone   ?? "").replace(/\s/g, "").includes(q.replace(/\s/g, ""))
      )
    })
  }, [filter, query, schools])

  // ── Optimistic update ──────────────────────────────────────────────────────
  function applyLocalUpdate(id, patch) {
    setSchools((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)))
    // Keep drawer in sync if the same school is open
    setDrawerSchool((prev) => prev?.id === id ? { ...prev, ...patch } : prev)
  }

  // ── Action confirm ─────────────────────────────────────────────────────────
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

  function openActionModal(school, action) {
    setActionModal({ school, action })
    setRejectReason("")
  }

  // ── Delete ─────────────────────────────────────────────────────────────────
  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await schoolApi.delete(deleteTarget.id)
      // Remove from local list
      setSchools((prev) => prev.filter((s) => s.id !== deleteTarget.id))
      // Close drawer if it was showing the deleted school
      if (drawerSchool?.id === deleteTarget.id) setDrawerSchool(null)
      toast.success(`"${deleteTarget.name}" has been permanently deleted.`)
    } catch (err) {
      toast.error(err.message ?? "Delete failed. Please try again.")
    } finally {
      setDeleting(false)
      setDeleteTarget(null)
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="w-full min-w-0">
      {/* Page header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
              All Institutions
            </h2>
            <span className="rounded-full bg-indigo-deep/10 px-3 py-0.5 text-sm font-semibold text-indigo-deep">
              {visible.length} {visible.length === 1 ? "institution" : "institutions"}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-muted">
            Browse, verify, and manage registered institutions.
          </p>
        </div>
        {onBack && (
          <div className="shrink-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-deep/15 bg-white px-4 py-2.5 text-sm font-semibold text-indigo-deep shadow-card transition-colors hover:bg-indigo-deep/5"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </button>
          </div>
        )}
      </div>

      {/* Search + filter bar */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <label htmlFor="school-search" className="sr-only">Search institutions</label>
          <svg
            className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-muted"
            fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            id="school-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, code, email, or mobile…"
            className="w-full rounded-xl border border-indigo-deep/10 bg-white py-2.5 pl-10 pr-4 text-sm text-charcoal shadow-card placeholder:text-slate-muted/80 focus:border-indigo-deep/30 focus:outline-none focus:ring-2 focus:ring-indigo-deep/20"
          />
        </div>
        <div className="flex w-full flex-wrap gap-2 rounded-xl bg-cool-white p-1 ring-1 ring-indigo-deep/10 lg:w-auto">
          {STATUS_FILTERS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`flex-1 rounded-lg px-3 py-2 text-xs font-medium transition-all duration-200 sm:flex-none sm:text-sm ${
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

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-indigo-deep/5 bg-white shadow-card">
        <div className="min-w-[860px]">
          {/* Header */}
          <div className="grid grid-cols-[minmax(0,2.2fr)_0.65fr_0.65fr_0.75fr_0.65fr_auto] gap-4 border-b border-indigo-deep/8 bg-cool-white/80 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-muted sm:px-6">
            <div>Institution</div>
            <div>Code</div>
            <div>Type</div>
            <div>Mobile</div>
            <div>Status</div>
            <div className="text-right">Actions</div>
          </div>

          {/* Rows */}
          <div className="divide-y divide-indigo-deep/5">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="grid grid-cols-[minmax(0,2.2fr)_0.65fr_0.65fr_0.75fr_0.65fr_auto] gap-4 px-4 py-4 sm:px-6"
                >
                  {Array.from({ length: 6 }).map((_, j) => (
                    <div key={j} className="h-4 animate-pulse rounded-md bg-indigo-deep/8" />
                  ))}
                </div>
              ))
            ) : (
              visible.map((school) => {
                const badge   = statusBadge(school.status)
                const actions = getActions(school.status)
                const isOpen  = drawerSchool?.id === school.id
                return (
                  <div
                    key={school.id}
                    className={`grid grid-cols-[minmax(0,2.2fr)_0.65fr_0.65fr_0.75fr_0.65fr_auto] gap-4 px-4 py-4 align-middle transition-colors sm:px-6 ${
                      isOpen
                        ? "bg-indigo-deep/[0.04] ring-1 ring-inset ring-indigo-deep/15"
                        : "hover:bg-indigo-deep/[0.02]"
                    }`}
                  >
                    {/* Institution name — clickable to open drawer */}
                    <button
                      type="button"
                      onClick={() => setDrawerSchool(isOpen ? null : school)}
                      className="min-w-0 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-deep/30 focus-visible:ring-offset-1 rounded-md"
                      title="Click to view full details"
                    >
                      <p className="truncate font-semibold text-charcoal hover:text-indigo-deep transition-colors">
                        {school.name}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-muted">
                        {school.address || school.email || "—"}
                      </p>
                    </button>

                    <div className="flex items-center font-mono text-sm font-medium text-charcoal">
                      {school.code}
                    </div>
                    <div className="flex items-center text-sm text-charcoal">
                      {TYPE_LABELS[school.institution_type] ?? school.institution_type ?? "—"}
                    </div>
                    <div className="flex items-center text-sm text-charcoal">
                      {school.phone ?? "—"}
                    </div>
                    <div className="flex items-center">
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-1.5">
                      {/* Eye / view-details button */}
                      <button
                        type="button"
                        onClick={() => setDrawerSchool(isOpen ? null : school)}
                        title={isOpen ? "Close details" : "View full details"}
                        aria-label={`${isOpen ? "Close" : "Open"} details for ${school.name}`}
                        className={`rounded-lg p-1.5 text-xs font-semibold transition ${
                          isOpen
                            ? "bg-indigo-deep text-white"
                            : "bg-indigo-deep/8 text-indigo-deep hover:bg-indigo-deep hover:text-white"
                        }`}
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </button>

                      {/* Status action buttons */}
                      {actions.includes("approve") && (
                        <button
                          type="button"
                          onClick={() => openActionModal(school, "approve")}
                          className="rounded-lg bg-emerald-100 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                        >
                          Approve
                        </button>
                      )}
                      {actions.includes("reject") && (
                        <button
                          type="button"
                          onClick={() => openActionModal(school, "reject")}
                          className="rounded-lg bg-red-100 px-2.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-600 hover:text-white"
                        >
                          Reject
                        </button>
                      )}
                      {actions.includes("suspend") && (
                        <button
                          type="button"
                          onClick={() => openActionModal(school, "suspend")}
                          className="rounded-lg bg-amber-100 px-2.5 py-1.5 text-xs font-semibold text-amber-700 transition hover:bg-amber-500 hover:text-white"
                        >
                          Suspend
                        </button>
                      )}

                      {/* Delete button */}
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(school)}
                        title="Delete institution"
                        aria-label={`Delete ${school.name}`}
                        className="rounded-lg bg-red-50 p-1.5 text-red-400 transition hover:bg-red-600 hover:text-white"
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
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

      {/* ── Detail drawer ─────────────────────────────────────────────────── */}
      {drawerSchool && (
        <DetailDrawer
          school={drawerSchool}
          onClose={() => setDrawerSchool(null)}
          onAction={openActionModal}
          onDelete={setDeleteTarget}
        />
      )}

      {/* ── Delete confirmation modal ──────────────────────────────────────── */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Institution"
      >
        {/* Danger banner */}
        <div className="mb-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
          <svg className="mt-0.5 h-5 w-5 shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <p className="text-sm font-medium text-red-700">
            This action is <span className="font-bold">permanent and cannot be undone.</span>
          </p>
        </div>

        <p className="text-sm text-slate-muted">
          You are about to permanently delete{" "}
          <span className="font-semibold text-charcoal">{deleteTarget?.name}</span>
          {deleteTarget?.code && (
            <> <span className="font-mono text-xs text-indigo-deep">({deleteTarget.code})</span></>
          )}
          . All associated data will be removed from the system.
        </p>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            disabled={deleting}
            className="flex-1 rounded-xl border border-indigo-deep/15 bg-white px-4 py-2.5 text-sm font-semibold text-charcoal transition hover:bg-indigo-deep/5 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:bg-red-700 disabled:opacity-60"
          >
            {deleting ? (
              <>
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Deleting…
              </>
            ) : (
              <>
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Yes, Delete Permanently
              </>
            )}
          </button>
        </div>
      </Modal>

      {/* ── Action confirmation modal ──────────────────────────────────────── */}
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
            <>
              Approve{" "}
              <span className="font-semibold text-charcoal">{actionModal?.school.name}</span>?
              This will mark it as <strong>Approved</strong> and activate the institution on the platform.
            </>
          )}
          {actionModal?.action === "reject" && (
            <>
              Reject{" "}
              <span className="font-semibold text-charcoal">{actionModal?.school.name}</span>?
              You may optionally provide a reason for the rejection.
            </>
          )}
          {actionModal?.action === "suspend" && (
            <>
              Suspend{" "}
              <span className="font-semibold text-charcoal">{actionModal?.school.name}</span>?
              The institution will be deactivated until re-approved.
            </>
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
          <button
            type="button"
            onClick={() => { setActionModal(null); setRejectReason("") }}
            className="flex-1 rounded-xl border border-indigo-deep/15 bg-white px-4 py-2.5 text-sm font-semibold text-charcoal transition hover:bg-indigo-deep/5"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={processing}
            className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-soft transition disabled:opacity-60 ${
              actionModal?.action === "approve"
                ? "bg-indigo-deep hover:bg-indigo-mid"
                : actionModal?.action === "suspend"
                  ? "bg-amber-500 hover:bg-amber-600"
                  : "bg-red-600 hover:bg-red-700"
            }`}
          >
            {processing && (
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            )}
            {processing
              ? "Processing…"
              : actionModal?.action === "approve"
                ? "Yes, Approve"
                : actionModal?.action === "reject"
                  ? "Yes, Reject"
                  : "Yes, Suspend"}
          </button>
        </div>
      </Modal>
    </div>
  )
}
