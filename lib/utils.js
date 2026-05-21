export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(dateStr) {
  if (!dateStr) return "—"
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(dateStr))
}

export function formatDateTime(dateStr) {
  if (!dateStr) return "—"
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateStr))
}

export function truncate(str, maxLen = 60) {
  if (!str) return ""
  return str.length > maxLen ? str.slice(0, maxLen) + "…" : str
}

export function classNames(...classes) {
  return classes.filter(Boolean).join(" ")
}

export function getInitials(name = "") {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("")
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
