const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

function getToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem("quizerai_token")
}

// ── 401 / session-expiry handler ─────────────────────────────────────────────
// AuthContext registers its logout() here on mount.
// Falls back to a hard redirect when called before AuthContext is ready.
let _onUnauthorized = null

export function setUnauthorizedHandler(fn) {
  _onUnauthorized = fn
}

function handleSessionExpired() {
  // Always clear storage first so stale tokens are gone
  localStorage.removeItem("quizerai_token")
  localStorage.removeItem("quizerai_refresh")
  localStorage.removeItem("quizerai_user")
  document.cookie = "quizerai_token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/"

  if (_onUnauthorized) {
    _onUnauthorized()
  } else {
    // Fallback: hard redirect before React is ready (rare edge case)
    window.location.href = "/login?expired=1"
  }
}

// ── Core fetch wrapper ────────────────────────────────────────────────────────
async function request(path, options = {}) {
  const token = getToken()
  const isFormData = options.body instanceof FormData
  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers })

  if (res.status === 401) {
    handleSessionExpired()
    // Throw so calling code doesn't proceed further
    throw new Error("Session expired. Please sign in again.")
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Request failed" }))
    throw new Error(error.detail ?? "Request failed")
  }

  if (res.status === 204) return null
  return res.json()
}

export const apiClient = {
  get:      (path)           => request(path, { method: "GET" }),
  post:     (path, body)     => request(path, { method: "POST",   body: JSON.stringify(body) }),
  patch:    (path, body)     => request(path, { method: "PATCH",  body: JSON.stringify(body) }),
  delete:   (path)           => request(path, { method: "DELETE" }),
  postForm: (path, formData) => request(path, { method: "POST",   body: formData }),
}

export { BASE_URL, getToken }
