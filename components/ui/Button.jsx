import { classNames } from "@/lib/utils"

const variants = {
  primary:
    "bg-indigo-deep text-white shadow-soft hover:bg-indigo-mid hover:shadow-glow-aqua disabled:opacity-50",
  secondary:
    "border border-indigo-deep/15 bg-white text-charcoal hover:bg-indigo-deep/5 disabled:opacity-50",
  danger:
    "bg-red-500 text-white hover:bg-red-600 disabled:opacity-50",
  ghost:
    "text-indigo-deep hover:bg-indigo-deep/5 disabled:opacity-50",
  aqua:
    "bg-aqua text-white shadow-glow-aqua hover:opacity-90 disabled:opacity-50",
}

const sizes = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-5 py-2.5 text-sm",
  lg: "px-8 py-3.5 text-base",
}

export default function Button({
  children,
  variant = "primary",
  size = "md",
  rounded = "xl",
  className = "",
  isLoading = false,
  disabled = false,
  ...props
}) {
  return (
    <button
      disabled={disabled || isLoading}
      className={classNames(
        "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-deep/30",
        `rounded-${rounded}`,
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {isLoading && (
        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
      )}
      {children}
    </button>
  )
}
