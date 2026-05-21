// Mock school data — used as fallback when backend is unavailable
export const SCHOOLS = [
  { id: 1, name: "St. Mary's High School", code: "SMHS01", level: "Class 12", address: "MG Road, Bangalore", mobile: "98765 43210", students: 1240, payment: "completed", amount: 25000, dueDate: "2026-04-01", paidDate: "2026-03-28", transactionId: "TXN2026001" },
  { id: 2, name: "Delhi Public School", code: "DPS02", level: "Class 12", address: "Sector 14, New Delhi", mobile: "98123 45670", students: 980, payment: "completed", amount: 32000, dueDate: "2026-04-01", paidDate: "2026-03-30", transactionId: "TXN2026002" },
  { id: 3, name: "Greenfield Academy", code: "GFA03", level: "Class 10", address: "Andheri West, Mumbai", mobile: "99001 12233", students: 620, payment: "pending", amount: 18000, dueDate: "2026-04-15", paidDate: null, transactionId: null },
  { id: 4, name: "Sunrise International", code: "SRI04", level: "Class 12", address: "Jubilee Hills, Hyderabad", mobile: "99887 76655", students: 850, payment: "completed", amount: 28000, dueDate: "2026-04-15", paidDate: "2026-04-12", transactionId: "TXN2026004" },
  { id: 5, name: "Cambridge School", code: "CAM05", level: "Class 10", address: "Alwarpet, Chennai", mobile: "98112 23344", students: 540, payment: "pending", amount: 22000, dueDate: "2026-04-20", paidDate: null, transactionId: null },
  { id: 6, name: "The Heritage School", code: "THS06", level: "Class 12", address: "Park Street, Kolkata", mobile: "98300 44556", students: 760, payment: "completed", amount: 30000, dueDate: "2026-04-01", paidDate: "2026-03-29", transactionId: "TXN2026006" },
  { id: 7, name: "Wisdom Public School", code: "WPS07", level: "Play school", address: "Koramangala, Bangalore", mobile: "97410 22233", students: 180, payment: "pending", amount: 12000, dueDate: "2026-05-01", paidDate: null, transactionId: null },
  { id: 8, name: "Modern Academy", code: "MA08", level: "Class 10", address: "Salt Lake, Kolkata", mobile: "97600 11122", students: 490, payment: "completed", amount: 20000, dueDate: "2026-04-01", paidDate: "2026-04-02", transactionId: "TXN2026008" },
]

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

export function paymentBadgeClass(status) {
  return status === "completed"
    ? "bg-emerald-100 text-emerald-700"
    : "bg-amber-100 text-amber-700"
}

export function paymentLabel(status) {
  return status === "completed" ? "Paid" : "Pending"
}
