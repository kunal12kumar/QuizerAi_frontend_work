const variants = {
  success: "bg-emerald-100 text-emerald-700",
  warning: "bg-amber-100 text-amber-700",
  danger: "bg-red-100 text-red-600",
  info: "bg-indigo-deep/10 text-indigo-deep",
  aqua: "bg-aqua/10 text-aqua",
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

export function statusBadge(status) {
  const map = {
    active: { variant: "success", label: "Active" },
    inactive: { variant: "neutral", label: "Inactive" },
    suspended: { variant: "danger", label: "Suspended" },
    pending: { variant: "warning", label: "Pending" },
    completed: { variant: "success", label: "Paid" },
    paid: { variant: "success", label: "Paid" },
    delivered: { variant: "success", label: "Delivered" },
    scheduled: { variant: "info", label: "Scheduled" },
    failed: { variant: "danger", label: "Failed" },
  }
  return map[status] ?? { variant: "neutral", label: status }
}
