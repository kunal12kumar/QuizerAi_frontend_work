"use client"

import { useState } from "react"
import { toast } from "react-toastify"
import { Input, Textarea } from "@/components/ui/Input"
import Button from "@/components/ui/Button"

const initial = { name: "St. Mary's High School", code: "SMHS01", address: "MG Road, Bangalore - 560001", phone: "9876543210", email: "admin@stmarys.edu" }

export default function InstitutionSettings() {
  const [form, setForm] = useState(initial)
  const [loading, setLoading] = useState(false)

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }))

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    await new Promise((r) => setTimeout(r, 800))
    toast.success("Institution settings updated successfully.")
    setLoading(false)
  }

  return (
    <div className="w-full min-w-0">
      <header className="mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">Institution Settings</h2>
        <p className="mt-1 text-sm text-slate-muted">Manage your institution profile and contact information</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="rounded-2xl border border-indigo-deep/10 bg-white p-6 shadow-card sm:p-8">
            <h3 className="mb-6 text-lg font-semibold text-charcoal">Institution Profile</h3>
            <div className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Input label="Institution Name" required value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="School name" />
                <Input label="Institution Code" required value={form.code} onChange={(e) => update("code", e.target.value.toUpperCase())} placeholder="e.g. SMHS01" />
              </div>
              <Textarea label="Address" rows={3} value={form.address} onChange={(e) => update("address", e.target.value)} placeholder="Full address" />
              <div className="grid gap-5 sm:grid-cols-2">
                <Input label="Phone" type="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="Phone number" />
                <Input label="Email" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="Email address" />
              </div>
            </div>
            <div className="mt-8">
              <Button type="submit" variant="primary" rounded="full" size="lg" isLoading={loading}>Save Changes</Button>
            </div>
          </form>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-indigo-deep/10 bg-white p-6 shadow-card">
            <h3 className="text-base font-semibold text-charcoal">Subscription</h3>
            <div className="mt-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-slate-muted">Plan</span>
                <span className="text-sm font-semibold text-indigo-deep">Professional</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-muted">Students</span>
                <span className="text-sm font-semibold text-charcoal">1,240 / 2,000</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-muted">Next billing</span>
                <span className="text-sm font-semibold text-charcoal">May 1, 2026</span>
              </div>
              <div className="mt-2 h-2 w-full rounded-full bg-indigo-deep/10">
                <div className="h-2 w-[62%] rounded-full bg-gradient-to-r from-indigo-deep to-aqua" />
              </div>
              <p className="text-xs text-slate-muted">62% of student capacity used</p>
            </div>
          </div>

          <div className="rounded-2xl border border-red-100 bg-red-50 p-5">
            <h3 className="text-base font-semibold text-red-700">Danger Zone</h3>
            <p className="mt-2 text-sm text-red-500">These actions cannot be undone.</p>
            <Button variant="danger" size="sm" className="mt-4 w-full" onClick={() => toast.error("Contact support to delete institution.")}>
              Request Account Deletion
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
