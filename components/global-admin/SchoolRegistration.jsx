"use client"

import { useState } from "react"
import { toast } from "react-toastify"
import { Input, Textarea, Select } from "@/components/ui/Input"
import Button from "@/components/ui/Button"
import { schoolApi } from "@/lib/api/school"

const initial = { name: "", code: "", address: "", phone: "", email: "" }

export default function SchoolRegistration() {
  const [form, setForm] = useState(initial)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [photoName, setPhotoName] = useState("")
  const [loading, setLoading] = useState(false)

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }))

  function handlePhoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setPhotoName(file.name)
    const reader = new FileReader()
    reader.onload = () => setPhotoPreview(reader.result)
    reader.readAsDataURL(file)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await schoolApi.create({ name: form.name, code: form.code, address: form.address, phone: form.phone, email: form.email })
      toast.success(`${form.name} registered successfully!`)
      setForm(initial)
      setPhotoPreview(null)
      setPhotoName("")
    } catch (err) {
      toast.error(err.message ?? "Registration failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full min-w-0">
      <header className="mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">Register Institution</h2>
        <p className="mt-1 text-sm text-slate-muted">Add a new school or institution to the QuizerAI platform</p>
      </header>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-indigo-deep/10 bg-white p-6 shadow-card sm:p-8 lg:p-10">
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          <div className="space-y-5">
            <Input
              label="Institution Name"
              required
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="e.g. St. Mary's High School"
            />
            <Input
              label="Unique Code"
              required
              value={form.code}
              onChange={(e) => update("code", e.target.value.toUpperCase())}
              placeholder="e.g. SMHS01"
            />
            <Textarea
              label="Address"
              rows={4}
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
              placeholder="Full institution address"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-charcoal">Institution Photo</label>
            <label className="flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-indigo-deep/20 bg-cool-white px-4 py-8 transition hover:border-indigo-deep/35 hover:bg-indigo-deep/5 lg:min-h-[280px]">
              {photoPreview ? (
                <img src={photoPreview} alt="Preview" className="mb-3 h-40 w-full rounded-lg object-cover lg:h-52" />
              ) : (
                <svg className="mb-3 h-10 w-10 text-slate-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              )}
              <span className="text-sm font-medium text-indigo-deep">{photoName || "Click to upload photo"}</span>
              <span className="mt-1 text-xs text-slate-muted">PNG, JPG up to 5MB</span>
              <input type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
            </label>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Input
            label="Phone Number"
            type="tel"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            placeholder="e.g. 9876543210"
          />
          <Input
            label="Email Address"
            type="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="admin@school.edu"
          />
        </div>

        <div className="mt-8 flex gap-4">
          <Button type="submit" variant="primary" rounded="full" size="lg" isLoading={loading}>
            Register Institution
          </Button>
          <Button type="button" variant="secondary" rounded="full" size="lg" onClick={() => { setForm(initial); setPhotoPreview(null); setPhotoName("") }}>
            Reset Form
          </Button>
        </div>
      </form>
    </div>
  )
}
