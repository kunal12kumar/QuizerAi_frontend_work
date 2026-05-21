export default function SearchBar({ value, onChange, placeholder = "Search…", id }) {
  return (
    <div className="relative w-full">
      {id && <label htmlFor={id} className="sr-only">{placeholder}</label>}
      <svg
        className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-muted"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        aria-hidden
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
      </svg>
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-indigo-deep/10 bg-white py-2.5 pl-10 pr-4 text-sm text-charcoal shadow-card placeholder:text-slate-muted/80 focus:border-indigo-deep/30 focus:outline-none focus:ring-2 focus:ring-indigo-deep/20"
      />
    </div>
  )
}
