import { apiClient, BASE_URL, getToken } from "./client"

export const schoolApi = {
  // ── Aggregate stats ──────────────────────────────────────────────────────
  stats: () => apiClient.get("/api/v1/school/stats"),

  // ── Listing & retrieval ──────────────────────────────────────────────────
  list: (params = {}) => {
    const qs = new URLSearchParams()
    if (params.skip  !== undefined) qs.set("skip",   String(params.skip))
    if (params.limit !== undefined) qs.set("limit",  String(params.limit))
    if (params.status)              qs.set("status", params.status)
    if (params.search)              qs.set("search", params.search)
    const query = qs.toString()
    return apiClient.get(`/api/v1/school/${query ? `?${query}` : ""}`)
  },

  get: (id) => apiClient.get(`/api/v1/school/${id}`),

  // ── Create / update / delete ─────────────────────────────────────────────
  create: (payload) => apiClient.post("/api/v1/school/", payload),
  update: (id, payload) => apiClient.patch(`/api/v1/school/${id}`, payload),
  delete: (id) => apiClient.delete(`/api/v1/school/${id}`),

  // ── Bulk import ──────────────────────────────────────────────────────────
  uploadExcel: (formData) => apiClient.postForm("/api/v1/school/upload-excel", formData),

  // Template download: triggers a browser file save using Fetch + Blob so the
  // request carries the Authorization header (required by the protected endpoint).
  templateDownload: async () => {
    const token = getToken()
    const res = await fetch(`${BASE_URL}/api/v1/school/template`, {
      method: "GET",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "Download failed" }))
      throw new Error(err.detail ?? "Download failed")
    }
    const blob = await res.blob()
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement("a")
    a.href     = url
    a.download = "institution_template.xlsx"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  },

  // ── Status transitions ───────────────────────────────────────────────────
  approve: (id)           => apiClient.post(`/api/v1/school/${id}/approve`),
  reject:  (id, reason)   => apiClient.post(`/api/v1/school/${id}/reject`, { reason: reason ?? null }),
  suspend: (id)           => apiClient.post(`/api/v1/school/${id}/suspend`),
}
