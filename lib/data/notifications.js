// Mock notification data — used as fallback when backend is unavailable
export const NOTIFICATIONS = [
  { id: 1, title: "Payment Reminder — April 2026", message: "Your subscription payment for the current term is due on April 15, 2026. Please ensure timely payment to avoid service interruption.", audience: "pending", recipientCount: 3, channel: "both", status: "delivered", sentAt: "2026-04-01T09:00:00Z" },
  { id: 2, title: "Platform Update v2.5", message: "We've launched new AI quiz generation and streaming tutor features. Log in to explore the improvements!", audience: "all", recipientCount: 8, channel: "email", status: "delivered", sentAt: "2026-03-28T14:30:00Z" },
  { id: 3, title: "Scheduled Maintenance", message: "QuizerAI will undergo scheduled maintenance on March 25 from 2:00–4:00 AM IST. No action required.", audience: "all", recipientCount: 8, channel: "sms", status: "scheduled", sentAt: "2026-03-24T20:00:00Z" },
  { id: 4, title: "Registration Confirmed", message: "Your school has been successfully registered on QuizerAI. Login credentials have been shared with the principal.", audience: "paid", recipientCount: 5, channel: "email", status: "delivered", sentAt: "2026-03-15T11:00:00Z" },
]

export const AUDIENCE_OPTIONS = [
  { id: "all", label: "All Schools" },
  { id: "paid", label: "Paid Schools" },
  { id: "pending", label: "Pending Payment" },
]

export const CHANNEL_OPTIONS = [
  { id: "both", label: "SMS + Email" },
  { id: "email", label: "Email only" },
  { id: "sms", label: "SMS only" },
]

export function audienceLabel(id) {
  return AUDIENCE_OPTIONS.find((o) => o.id === id)?.label ?? id
}

export function channelLabel(id) {
  return CHANNEL_OPTIONS.find((o) => o.id === id)?.label ?? id
}

export function formatSentAt(dateStr) {
  if (!dateStr) return "—"
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateStr))
}

export function statusBadgeClass(status) {
  if (status === "delivered") return "bg-emerald-100 text-emerald-700"
  if (status === "scheduled") return "bg-indigo-deep/10 text-indigo-deep"
  return "bg-red-100 text-red-600"
}

export function statusLabel(status) {
  if (status === "delivered") return "Delivered"
  if (status === "scheduled") return "Scheduled"
  return "Failed"
}
