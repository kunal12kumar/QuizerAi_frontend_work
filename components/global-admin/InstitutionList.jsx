"use client"

import { useEffect, useMemo, useState } from "react"
import { toast } from "react-toastify"
import Badge, { statusBadge } from "@/components/ui/Badge"
import SearchBar from "@/components/ui/SearchBar"
import FilterTabs from "@/components/ui/FilterTabs"
import Modal from "@/components/ui/Modal"
import Button from "@/components/ui/Button"
import { schoolApi } from "@/lib/api/school"

const FILTERS = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "inactive", label: "Inactive" },
]

const MOCK = [
  { id: 1, name: "St. Mary's High School", code: "SMHS01", email: "admin@stmarys.edu", phone: "9876543210", address: "MG Road, Bangalore", is_active: true },
  { id: 2, name: "Delhi Public School", code: "DPS02", email: "admin@dps.edu", phone: "9812345670", address: "Sector 14, Delhi", is_active: true },
  { id: 3, name: "Greenfield Academy", code: "GFA03", email: "info@greenfield.edu", phone: "9900112233", address: "Andheri, Mumbai", is_active: false },
  { id: 4, name: "Sunrise International", code: "SRI04", email: "contact@sunrise.edu", phone: "9988776655", address: "Jubilee Hills, Hyderabad", is_active: true },
  { id: 5, name: "Cambridge School", code: "CAM05", email: "cambridge@mail.edu", phone: "9811223344", address: "Alwarpet, Chennai", is_active: false },
]

export default function InstitutionList({ onBack }) {
  const [schools, setSchools] = useState([])
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState("all")
  const [actionModal, setActionModal] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    schoolApi.list()
      .then((data) => setSchools(data.length ? data : MOCK))
      .catch(() => setSchools(MOCK))
      .finally(() => setLoading(false))
  }, [])

  const visible = useMemo(() => {
    const q = query.toLowerCase()
    return schools.filter((s) => {
      if (filter === "active" && !s.is_active) return false
      if (filter === "inactive" && s.is_active) return false
      if (!q) return true
      return s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q) || (s.email ?? "").toLowerCase().includes(q)
    })
  }, [schools, query, filter])

  async function handleToggle(school) {
    try {
      await schoolApi.update(school.id, { is_active: !school.is_active })
      setSchools((prev) => prev.map((s) => s.id === school.id ? { ...s, is_active: !s.is_active } : s))
      toast.success(`${school.name} ${school.is_active ? "suspended" : "activated"} successfully.`)
    } catch {
      toast.error("Failed to update institution status.")
    }
    setActionModal(null)
  }

  return (
    <div className="w-full min-w-0">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">All Institutions</h2>
            <span className="rounded-full bg-indigo-deep/10 px-3 py-0.5 text-sm font-semibold text-indigo-deep">
              {visible.length} {visible.length === 1 ? "school" : "schools"}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-muted">Manage, verify and suspend registered institutions.</p>
        </div>
        {onBack && (
          <Button variant="secondary" size="md" onClick={onBack} className="shrink-0">
            ← Back to Dashboard
          </Button>
        )}
      </div>

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <SearchBar value={query} onChange={setQuery} placeholder="Search by name, code, email…" id="inst-search" className="lg:max-w-md" />
        <FilterTabs tabs={FILTERS} active={filter} onChange={setFilter} />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-indigo-deep/5 bg-white shadow-card">
        <div className="min-w-[780px]">
          <div className="grid grid-cols-[minmax(0,2fr)_0.7fr_0.9fr_0.8fr_0.7fr_auto] gap-4 border-b border-indigo-deep/8 bg-cool-white/80 px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-muted">
            <div>Institution</div>
            <div>Code</div>
            <div>Email</div>
            <div>Phone</div>
            <div>Status</div>
            <div className="text-right">Actions</div>
          </div>
          <div className="divide-y divide-indigo-deep/5">
            {visible.map((s) => {
              const b = statusBadge(s.is_active ? "active" : "inactive")
              return (
                <div key={s.id} className="grid grid-cols-[minmax(0,2fr)_0.7fr_0.9fr_0.8fr_0.7fr_auto] gap-4 px-6 py-4 transition-colors hover:bg-indigo-deep/[0.02]">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-charcoal">{s.name}</p>
                    <p className="mt-0.5 truncate text-xs text-slate-muted">{s.address}</p>
                  </div>
                  <div className="flex items-center text-sm text-charcoal">{s.code}</div>
                  <div className="flex items-center text-sm text-charcoal">{s.email ?? "—"}</div>
                  <div className="flex items-center text-sm text-charcoal">{s.phone ?? "—"}</div>
                  <div className="flex items-center"><Badge variant={b.variant}>{b.label}</Badge></div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setActionModal(s)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        s.is_active
                          ? "bg-red-100 text-red-600 hover:bg-red-600 hover:text-white"
                          : "bg-indigo-deep/10 text-indigo-deep hover:bg-indigo-deep hover:text-white"
                      }`}
                    >
                      {s.is_active ? "Suspend" : "Activate"}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
          {visible.length === 0 && (
            <div className="px-6 py-12 text-center text-sm text-slate-muted">No institutions match your search.</div>
          )}
        </div>
      </div>

      <Modal
        open={Boolean(actionModal)}
        onClose={() => setActionModal(null)}
        title={actionModal?.is_active ? "Suspend Institution" : "Activate Institution"}
      >
        <p className="text-sm text-slate-muted">
          Are you sure you want to {actionModal?.is_active ? "suspend" : "activate"}{" "}
          <span className="font-semibold text-charcoal">{actionModal?.name}</span>?
        </p>
        <div className="mt-6 flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setActionModal(null)}>Cancel</Button>
          <Button
            variant={actionModal?.is_active ? "danger" : "primary"}
            className="flex-1"
            onClick={() => actionModal && handleToggle(actionModal)}
          >
            {actionModal?.is_active ? "Yes, Suspend" : "Yes, Activate"}
          </Button>
        </div>
      </Modal>
    </div>
  )
}
