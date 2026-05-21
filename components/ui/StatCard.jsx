export default function StatCard({
  label,
  value,
  subtext,
  icon,
  accent = "from-indigo-deep to-indigo-mid",
  glow = "shadow-[0_8px_24px_rgba(37,32,100,0.18)]",
  onClick,
  delay = 0,
}) {
  const El = onClick ? "button" : "article"
  return (
    <El
      type={onClick ? "button" : undefined}
      onClick={onClick}
      style={{ animationDelay: `${delay}ms` }}
      className={`dashboard-fade-in group relative overflow-hidden rounded-2xl border border-indigo-deep/5 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-soft sm:p-6 ${onClick ? "w-full cursor-pointer text-left" : ""}`}
    >
      <div
        className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${accent} opacity-10 transition-opacity group-hover:opacity-20`}
        aria-hidden
      />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-muted">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
            {typeof value === "number" ? value.toLocaleString() : value}
          </p>
          {subtext && <p className="mt-2 text-xs font-medium text-aqua">{subtext}</p>}
        </div>
        {icon && (
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${accent} text-white ${glow} transition-transform group-hover:scale-105`}
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {icon}
            </svg>
          </div>
        )}
      </div>
    </El>
  )
}
