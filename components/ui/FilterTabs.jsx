export default function FilterTabs({ tabs, active, onChange }) {
  return (
    <div className="flex w-full flex-wrap gap-2 rounded-xl bg-cool-white p-1 ring-1 ring-indigo-deep/10 lg:w-auto">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 sm:flex-none ${
            active === tab.id
              ? "bg-indigo-deep text-white shadow-soft"
              : "text-charcoal/70 hover:text-indigo-deep"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
