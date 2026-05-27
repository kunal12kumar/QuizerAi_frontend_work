"use client"

import { useState } from "react"
import { toast } from "react-toastify"
import { schoolApi } from "@/lib/api/school"

// ── Constants ─────────────────────────────────────────────────────────────────
const MODES = [
  { id: "form",  label: "Fill Form",    icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" },
  { id: "excel", label: "Upload Excel", icon: "M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" },
]

const TYPE_OPTIONS = [
  { value: "school",   label: "School" },
  { value: "coaching", label: "Coaching Centre" },
  { value: "college",  label: "College" },
  { value: "academy",  label: "Academy" },
]

const BOARD_OPTIONS = [
  { value: "cbse",        label: "CBSE" },
  { value: "icse",        label: "ICSE" },
  { value: "state_board", label: "State Board" },
  { value: "ib",          label: "IB" },
  { value: "cambridge",   label: "Cambridge" },
  { value: "other",       label: "Other" },
]

const LEGAL_ENTITY_OPTIONS = [
  { value: "",           label: "Select type…" },
  { value: "trust",      label: "Trust" },
  { value: "society",    label: "Society" },
  { value: "pvt_ltd",    label: "Private Limited Company" },
  { value: "ngo",        label: "NGO" },
  { value: "government", label: "Government Body" },
]

const INITIAL_FORM = {
  // Required — Basic
  name:                    "",
  institution_type:        "school",
  board_affiliation:       "cbse",
  registration_number:     "",
  // Required — Contact
  official_email:          "",
  primary_contact_name:    "",
  primary_contact_mobile:  "",
  primary_contact_email:   "",
  // Optional — Academic
  affiliation_number:      "",
  udise_code:              "",
  year_established:        "",
  official_website:        "",
  total_students:          "",
  total_teachers:          "",
  // Optional — Principal
  principal_name:          "",
  principal_mobile:        "",
  // Optional — Address
  address_line1:           "",
  address_line2:           "",
  city:                    "",
  district:                "",
  state:                   "",
  pincode:                 "",
  // Optional — Legal Entity
  legal_entity_type:                "",
  legal_entity_name:                "",
  pan_number:                       "",
  gst_number:                       "",
  authorized_signatory_name:        "",
  authorized_signatory_designation: "",
  // Mandatory — Billing
  billing_contact_person:  "",
  billing_email:           "",
  billing_mobile:          "",   // optional
  billing_address:         "",
  purchase_order_required: false, // optional
}

// ── Shared input style ────────────────────────────────────────────────────────
const cx =
  "w-full rounded-xl border border-indigo-deep/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition placeholder:text-slate-muted/70 focus:border-indigo-deep/40 focus:ring-2 focus:ring-indigo-deep/10"

// ── Sub-components ────────────────────────────────────────────────────────────
function Field({ label, required, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-charcoal">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
    </div>
  )
}

function SectionHeading({ label, note }) {
  return (
    <div className="col-span-full border-b border-indigo-deep/8 pb-2 pt-4 first:pt-0">
      <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-indigo-deep">
        {label}
        {note && <span className="font-normal normal-case text-xs text-slate-muted">{note}</span>}
      </h3>
    </div>
  )
}

function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function SchoolRegistrationForm() {
  const [mode, setMode]               = useState("form")
  const [form, setForm]               = useState(INITIAL_FORM)
  const [submitting, setSubmitting]   = useState(false)
  const [xlsxFile, setXlsxFile]       = useState(null)
  const [uploading, setUploading]     = useState(false)
  const [uploadResult, setUploadResult] = useState(null)
  const [downloading, setDownloading] = useState(false)

  const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }))

  // ── Form submit ────────────────────────────────────────────────────────────
  async function handleFormSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    try {
      const payload = {
        // Required
        name:                   form.name.trim(),
        institution_type:       form.institution_type,
        board_affiliation:      form.board_affiliation,
        registration_number:    form.registration_number.trim(),
        official_email:         form.official_email.trim(),
        primary_contact_name:   form.primary_contact_name.trim(),
        primary_contact_mobile: form.primary_contact_mobile.trim(),
        primary_contact_email:  form.primary_contact_email.trim(),
        // Mandatory billing
        billing_contact_person: form.billing_contact_person.trim(),
        billing_email:          form.billing_email.trim(),
        billing_address:        form.billing_address.trim(),
        purchase_order_required: form.purchase_order_required,
        // Optional fields — only include when non-empty
        ...(form.affiliation_number      && { affiliation_number:      form.affiliation_number.trim() }),
        ...(form.udise_code              && { udise_code:              form.udise_code.trim() }),
        ...(form.year_established        && { year_established:        parseInt(form.year_established, 10) }),
        ...(form.official_website        && { official_website:        form.official_website.trim() }),
        ...(form.total_students          && { total_students:          parseInt(form.total_students, 10) }),
        ...(form.total_teachers          && { total_teachers:          parseInt(form.total_teachers, 10) }),
        ...(form.principal_name          && { principal_name:          form.principal_name.trim() }),
        ...(form.principal_mobile        && { principal_mobile:        form.principal_mobile.trim() }),
        ...(form.address_line1           && { address_line1:           form.address_line1.trim() }),
        ...(form.address_line2           && { address_line2:           form.address_line2.trim() }),
        ...(form.city                    && { city:                    form.city.trim() }),
        ...(form.district                && { district:                form.district.trim() }),
        ...(form.state                   && { state:                   form.state.trim() }),
        ...(form.pincode                 && { pincode:                 form.pincode.trim() }),
        // Legal entity — all optional
        ...(form.legal_entity_type                && { legal_entity_type:                form.legal_entity_type }),
        ...(form.legal_entity_name                && { legal_entity_name:                form.legal_entity_name.trim() }),
        ...(form.pan_number                       && { pan_number:                       form.pan_number.trim().toUpperCase() }),
        ...(form.gst_number                       && { gst_number:                       form.gst_number.trim().toUpperCase() }),
        ...(form.authorized_signatory_name        && { authorized_signatory_name:        form.authorized_signatory_name.trim() }),
        ...(form.authorized_signatory_designation && { authorized_signatory_designation: form.authorized_signatory_designation.trim() }),
        // Billing optional
        ...(form.billing_mobile && { billing_mobile: form.billing_mobile.trim() }),
      }

      await schoolApi.create(payload)
      toast.success(`"${form.name}" registered successfully!`)
      setForm(INITIAL_FORM)
    } catch (err) {
      toast.error(err.message ?? "Registration failed. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  // ── Excel upload ───────────────────────────────────────────────────────────
  async function handleExcelUpload(e) {
    e.preventDefault()
    if (!xlsxFile) { toast.error("Please select an Excel file first."); return }
    setUploading(true)
    setUploadResult(null)
    try {
      const fd = new FormData()
      fd.append("file", xlsxFile)
      const result = await schoolApi.uploadExcel(fd)
      setUploadResult(result)
      if (result.created > 0) {
        toast.success(`${result.created} institution${result.created !== 1 ? "s" : ""} imported!`)
      } else {
        toast.warning("No new institutions were created — check the error details below.")
      }
    } catch (err) {
      toast.error(err.message ?? "Upload failed. Check the file format and try again.")
    } finally {
      setUploading(false)
    }
  }

  async function handleDownloadTemplate() {
    setDownloading(true)
    try {
      await schoolApi.templateDownload()
    } catch {
      toast.error("Failed to download template. Please try again.")
    } finally {
      setDownloading(false)
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="w-full min-w-0">
      {/* Header */}
      <header className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
          Register Institution
        </h2>
        <p className="mt-1 text-sm text-slate-muted">
          Add a new school or institution to QuizerAI — fill the form manually or bulk-import via Excel
        </p>
      </header>

      {/* Mode tabs */}
      <div className="mb-8 flex w-fit rounded-xl bg-cool-white p-1 ring-1 ring-indigo-deep/10">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-all duration-200 ${
              mode === m.id
                ? "bg-indigo-deep text-white shadow-soft"
                : "text-charcoal/70 hover:text-indigo-deep"
            }`}
          >
            <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={m.icon} />
            </svg>
            {m.label}
          </button>
        ))}
      </div>

      {/* ── FORM MODE ─────────────────────────────────────────────────────── */}
      {mode === "form" && (
        <form
          onSubmit={handleFormSubmit}
          className="rounded-2xl border border-indigo-deep/10 bg-white p-6 shadow-card sm:p-8"
        >
          <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">

            {/* ── 1. Basic Information ──────────────────────────────────── */}
            <SectionHeading label="Basic Information" />

            <Field label="Institution Name" required>
              <input
                type="text" required
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                className={cx}
                placeholder="e.g. St. Mary's High School"
              />
            </Field>

            <Field label="Institution Type" required>
              <select
                required value={form.institution_type}
                onChange={(e) => set("institution_type", e.target.value)}
                className={`${cx} cursor-pointer`}
              >
                {TYPE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </Field>

            <Field label="Board Affiliation" required>
              <select
                required value={form.board_affiliation}
                onChange={(e) => set("board_affiliation", e.target.value)}
                className={`${cx} cursor-pointer`}
              >
                {BOARD_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </Field>

            <Field label="Govt. Registration Number" required>
              <input
                type="text" required
                value={form.registration_number}
                onChange={(e) => set("registration_number", e.target.value)}
                className={cx}
                placeholder="e.g. GOV-REG-2024-001"
              />
            </Field>

            {/* ── 2. Contact Details ────────────────────────────────────── */}
            <SectionHeading label="Contact Details" />

            <Field label="Official Email" required>
              <input
                type="email" required
                value={form.official_email}
                onChange={(e) => set("official_email", e.target.value)}
                className={cx}
                placeholder="admin@institution.edu"
              />
            </Field>

            <Field label="Primary Contact Name" required>
              <input
                type="text" required
                value={form.primary_contact_name}
                onChange={(e) => set("primary_contact_name", e.target.value)}
                className={cx}
                placeholder="Full name of the primary contact"
              />
            </Field>

            <Field label="Primary Contact Mobile" required>
              <input
                type="tel" required
                value={form.primary_contact_mobile}
                onChange={(e) => set("primary_contact_mobile", e.target.value)}
                className={cx}
                placeholder="10-digit mobile number"
              />
            </Field>

            <Field label="Primary Contact Email" required>
              <input
                type="email" required
                value={form.primary_contact_email}
                onChange={(e) => set("primary_contact_email", e.target.value)}
                className={cx}
                placeholder="contact@institution.edu"
              />
            </Field>

            {/* ── 3. Academic Information ───────────────────────────────── */}
            <SectionHeading label="Academic Information" note="(optional)" />

            <Field label="Affiliation Number">
              <input type="text" value={form.affiliation_number} onChange={(e) => set("affiliation_number", e.target.value)} className={cx} placeholder="e.g. AFF-12345" />
            </Field>

            <Field label="UDISE Code">
              <input type="text" value={form.udise_code} onChange={(e) => set("udise_code", e.target.value)} className={cx} placeholder="11-digit UDISE code" />
            </Field>

            <Field label="Year Established">
              <input type="number" min={1800} max={new Date().getFullYear()} value={form.year_established} onChange={(e) => set("year_established", e.target.value)} className={cx} placeholder="e.g. 1998" />
            </Field>

            <Field label="Official Website">
              <input type="url" value={form.official_website} onChange={(e) => set("official_website", e.target.value)} className={cx} placeholder="https://www.institution.edu" />
            </Field>

            <Field label="Total Students">
              <input type="number" min={0} value={form.total_students} onChange={(e) => set("total_students", e.target.value)} className={cx} placeholder="e.g. 500" />
            </Field>

            <Field label="Total Teachers">
              <input type="number" min={0} value={form.total_teachers} onChange={(e) => set("total_teachers", e.target.value)} className={cx} placeholder="e.g. 30" />
            </Field>

            {/* ── 4. Principal Details ──────────────────────────────────── */}
            <SectionHeading label="Principal Details" note="(optional)" />

            <Field label="Principal Name">
              <input type="text" value={form.principal_name} onChange={(e) => set("principal_name", e.target.value)} className={cx} placeholder="Full name of the principal" />
            </Field>

            <Field label="Principal Mobile">
              <input type="tel" value={form.principal_mobile} onChange={(e) => set("principal_mobile", e.target.value)} className={cx} placeholder="10-digit mobile number" />
            </Field>

            {/* ── 5. Address ────────────────────────────────────────────── */}
            <SectionHeading label="Address" note="(optional)" />

            <Field label="Address Line 1">
              <input type="text" value={form.address_line1} onChange={(e) => set("address_line1", e.target.value)} className={cx} placeholder="Street / Building name" />
            </Field>

            <Field label="Address Line 2">
              <input type="text" value={form.address_line2} onChange={(e) => set("address_line2", e.target.value)} className={cx} placeholder="Area / Locality" />
            </Field>

            <Field label="City">
              <input type="text" value={form.city} onChange={(e) => set("city", e.target.value)} className={cx} placeholder="City name" />
            </Field>

            <Field label="District">
              <input type="text" value={form.district} onChange={(e) => set("district", e.target.value)} className={cx} placeholder="District name" />
            </Field>

            <Field label="State">
              <input type="text" value={form.state} onChange={(e) => set("state", e.target.value)} className={cx} placeholder="State name" />
            </Field>

            <Field label="Pincode">
              <input type="text" maxLength={10} value={form.pincode} onChange={(e) => set("pincode", e.target.value)} className={cx} placeholder="6-digit pincode" />
            </Field>

            {/* ── 6. Legal Entity Information ───────────────────────────── */}
            <SectionHeading label="Legal Entity Information" note="(optional)" />

            <Field label="Legal Entity Type">
              <select
                value={form.legal_entity_type}
                onChange={(e) => set("legal_entity_type", e.target.value)}
                className={`${cx} cursor-pointer`}
              >
                {LEGAL_ENTITY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value} disabled={o.value === "" && form.legal_entity_type !== ""}>
                    {o.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Trust / Society / Company Name">
              <input
                type="text"
                value={form.legal_entity_name}
                onChange={(e) => set("legal_entity_name", e.target.value)}
                className={cx}
                placeholder="Full registered legal name"
              />
            </Field>

            <Field label="PAN Number">
              <input
                type="text"
                value={form.pan_number}
                onChange={(e) => set("pan_number", e.target.value.toUpperCase())}
                className={cx}
                placeholder="e.g. AABCE1234F"
                maxLength={10}
              />
            </Field>

            <Field label="GST Number">
              <input
                type="text"
                value={form.gst_number}
                onChange={(e) => set("gst_number", e.target.value.toUpperCase())}
                className={cx}
                placeholder="e.g. 29AABCE1234F1Z5"
                maxLength={15}
              />
            </Field>

            <Field label="Authorized Signatory Name">
              <input
                type="text"
                value={form.authorized_signatory_name}
                onChange={(e) => set("authorized_signatory_name", e.target.value)}
                className={cx}
                placeholder="Full name of authorized signatory"
              />
            </Field>

            <Field label="Authorized Signatory Designation">
              <input
                type="text"
                value={form.authorized_signatory_designation}
                onChange={(e) => set("authorized_signatory_designation", e.target.value)}
                className={cx}
                placeholder="e.g. Chairman / Secretary"
              />
            </Field>

            {/* ── 7. Billing & Payment Information ──────────────────────── */}
            <SectionHeading label="Billing & Payment Information" />
            {/* Mandatory notice */}
            <p className="col-span-full -mt-2 text-xs text-slate-muted">
              Fields marked <span className="text-red-500 font-semibold">*</span> are required for invoicing and payment processing.
            </p>

            <Field label="Billing Contact Name" required>
              <input
                type="text" required
                value={form.billing_contact_person}
                onChange={(e) => set("billing_contact_person", e.target.value)}
                className={cx}
                placeholder="Name of billing contact person"
              />
            </Field>

            <Field label="Billing Email" required>
              <input
                type="email" required
                value={form.billing_email}
                onChange={(e) => set("billing_email", e.target.value)}
                className={cx}
                placeholder="billing@institution.edu"
              />
            </Field>

            <Field label="Billing Mobile">
              <input
                type="tel"
                value={form.billing_mobile}
                onChange={(e) => set("billing_mobile", e.target.value)}
                className={cx}
                placeholder="Billing contact mobile (optional)"
              />
            </Field>

            <Field label="Billing Address" required>
              <input
                type="text" required
                value={form.billing_address}
                onChange={(e) => set("billing_address", e.target.value)}
                className={`${cx} lg:col-span-2`}
                placeholder="Full billing address for invoices"
              />
            </Field>

            {/* Purchase Order Required — checkbox */}
            <div className="col-span-full flex items-center gap-3">
              <button
                type="button"
                role="checkbox"
                aria-checked={form.purchase_order_required}
                onClick={() => set("purchase_order_required", !form.purchase_order_required)}
                className={`relative h-5 w-5 shrink-0 rounded border-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-deep/30 ${
                  form.purchase_order_required
                    ? "border-indigo-deep bg-indigo-deep"
                    : "border-indigo-deep/30 bg-white hover:border-indigo-deep/60"
                }`}
              >
                {form.purchase_order_required && (
                  <svg className="absolute inset-0 m-auto h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
              <span className="text-sm text-charcoal">
                Purchase Order (PO) required before invoicing
                <span className="ml-1 text-xs text-slate-muted">(optional)</span>
              </span>
            </div>

          </div>{/* end grid */}

          {/* Action buttons */}
          <div className="mt-8 flex flex-wrap gap-4 border-t border-indigo-deep/8 pt-6">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-indigo-deep px-10 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-indigo-mid hover:shadow-glow-aqua disabled:opacity-60"
            >
              {submitting && <Spinner />}
              {submitting ? "Registering…" : "Register Institution"}
            </button>
            <button
              type="button"
              onClick={() => setForm(INITIAL_FORM)}
              className="rounded-full border border-indigo-deep/15 px-10 py-3 text-sm font-semibold text-charcoal transition hover:bg-indigo-deep/5"
            >
              Reset Form
            </button>
          </div>
        </form>
      )}

      {/* ── EXCEL MODE ────────────────────────────────────────────────────── */}
      {mode === "excel" && (
        <div className="space-y-5">

          {/* Step 1 */}
          <div className="rounded-2xl border border-indigo-deep/10 bg-white p-6 shadow-card">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-indigo-deep">Step 1</p>
                <h3 className="mt-0.5 text-base font-semibold text-charcoal">Download the Excel template</h3>
                <p className="mt-1 text-sm text-slate-muted">
                  The template includes all sections: Basic, Contact, Academic, Address,
                  Legal Entity, and Billing. Add one institution per row from row 2 onward.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadTemplate}
                disabled={downloading}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-indigo-deep/10 px-5 py-2.5 text-sm font-semibold text-indigo-deep transition hover:bg-indigo-deep hover:text-white disabled:opacity-60"
              >
                {downloading ? <Spinner /> : (
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                )}
                {downloading ? "Downloading…" : "Download Template (.xlsx)"}
              </button>
            </div>
          </div>

          {/* Step 2 */}
          <div className="rounded-2xl border border-indigo-deep/10 bg-white p-6 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-deep">Step 2</p>
            <h3 className="mt-0.5 mb-5 text-base font-semibold text-charcoal">Upload your filled template</h3>

            <form onSubmit={handleExcelUpload} className="space-y-5">
              <label className="flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-indigo-deep/20 bg-cool-white px-4 py-8 transition hover:border-indigo-deep/40 hover:bg-indigo-deep/5">
                {xlsxFile ? (
                  <>
                    <svg className="mb-3 h-10 w-10 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-sm font-semibold text-charcoal">{xlsxFile.name}</p>
                    <p className="mt-1 text-xs text-slate-muted">{(xlsxFile.size / 1024).toFixed(1)} KB — click to change</p>
                  </>
                ) : (
                  <>
                    <svg className="mb-3 h-10 w-10 text-slate-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <p className="text-sm font-medium text-slate-muted">
                      Click to select your <span className="font-semibold text-indigo-deep">.xlsx</span> file
                    </p>
                    <p className="mt-1 text-xs text-slate-muted">Only Excel files (.xlsx) are accepted</p>
                  </>
                )}
                <input
                  type="file"
                  accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                  className="hidden"
                  onChange={(e) => { setXlsxFile(e.target.files?.[0] ?? null); setUploadResult(null) }}
                />
              </label>

              <button
                type="submit"
                disabled={!xlsxFile || uploading}
                className="inline-flex items-center gap-2 rounded-full bg-indigo-deep px-10 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-indigo-mid disabled:opacity-60"
              >
                {uploading && <Spinner />}
                {uploading ? "Importing…" : "Import Institutions"}
              </button>
            </form>
          </div>

          {/* Upload result */}
          {uploadResult && (
            <div className="rounded-2xl border border-indigo-deep/10 bg-white p-6 shadow-card">
              <h3 className="mb-5 text-base font-semibold text-charcoal">Import Result</h3>
              <div className="flex flex-wrap gap-8 border-b border-indigo-deep/8 pb-5">
                <div>
                  <p className="text-3xl font-bold text-emerald-600">{uploadResult.created}</p>
                  <p className="mt-1 text-xs font-medium text-slate-muted">Institutions created</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-amber-500">{uploadResult.skipped}</p>
                  <p className="mt-1 text-xs font-medium text-slate-muted">Rows skipped</p>
                </div>
              </div>
              {uploadResult.errors.length > 0 ? (
                <div className="mt-5">
                  <p className="mb-2 text-sm font-semibold text-red-600">
                    Issues ({uploadResult.errors.length}{uploadResult.errors.length >= 25 ? "+" : ""}):
                  </p>
                  <ul className="max-h-52 overflow-y-auto divide-y divide-red-100 rounded-xl border border-red-100 bg-red-50">
                    {uploadResult.errors.map((msg, i) => (
                      <li key={i} className="px-4 py-2 text-xs text-red-700">{msg}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="mt-4 text-sm font-medium text-emerald-600">✓ All rows processed without errors.</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
