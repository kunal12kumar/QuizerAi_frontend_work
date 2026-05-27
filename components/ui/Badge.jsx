const variants = {
  success: "bg-emerald-100 text-emerald-700",
  warning: "bg-amber-100 text-amber-700",
  danger:  "bg-red-100 text-red-600",
  info:    "bg-indigo-deep/10 text-indigo-deep",
  aqua:    "bg-aqua/10 text-aqua",
  neutral: "bg-slate-100 text-slate-600",
}

export default function Badge({ children, variant = "info", className = "" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  )
}

/**
 * Map any status string → { variant, label } for use with <Badge>.
 * Covers generic active/inactive states + all InstitutionStatus enum values.
 */
export function statusBadge(status) {
  const map = {
    // Generic
    active:   { variant: "success", label: "Active" },
    inactive: { variant: "neutral", label: "Inactive" },

    // Institution statuses
    draft:                { variant: "neutral", label: "Draft" },
    pending_verification: { variant: "warning", label: "Pending" },
    under_review:         { variant: "info",    label: "Under Review" },
    approved:             { variant: "success", label: "Approved" },
    rejected:             { variant: "danger",  label: "Rejected" },
    suspended:            { variant: "danger",  label: "Suspended" },
    subscription_expired: { variant: "warning", label: "Expired" },

    // Payment / notification statuses
    completed: { variant: "success", label: "Paid" },
    paid:       { variant: "success", label: "Paid" },
    pending:    { variant: "warning", label: "Pending" },
    delivered:  { variant: "success", label: "Delivered" },
    scheduled:  { variant: "info",    label: "Scheduled" },
    failed:     { variant: "danger",  label: "Failed" },
  }
  return map[status] ?? { variant: "neutral", label: status ?? "Unknown" }
}
