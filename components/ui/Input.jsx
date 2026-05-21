import { classNames } from "@/lib/utils"

const baseClass =
  "w-full rounded-xl border border-indigo-deep/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-indigo-deep/40 focus:ring-2 focus:ring-indigo-deep/10 placeholder:text-slate-muted/70 disabled:opacity-60"

export function Input({ label, error, className = "", ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-charcoal">{label}</label>
      )}
      <input className={classNames(baseClass, error ? "border-red-400" : "", className)} {...props} />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}

export function Textarea({ label, error, className = "", ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-charcoal">{label}</label>
      )}
      <textarea
        className={classNames(baseClass, "resize-none", error ? "border-red-400" : "", className)}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}

export function Select({ label, error, children, className = "", ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-charcoal">{label}</label>
      )}
      <select
        className={classNames(baseClass, "cursor-pointer", error ? "border-red-400" : "", className)}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}

export default Input
