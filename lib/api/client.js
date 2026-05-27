const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

function getToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem("quizerai_token")
}

async function request(path, options = {}) {
  const token = getToken()
  // Do NOT set Content-Type for FormData — the browser sets it with the correct boundary
  const isFormData = options.body instanceof FormData
  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Request failed" }))
    throw new Error(error.detail ?? "Request failed")
  }

  if (res.status === 204) return null
  return res.json()
}

export const apiClient = {
  get:      (path)        => request(path, { method: "GET" }),
  post:     (path, body)  => request(path, { method: "POST",  body: JSON.stringify(body) }),
  patch:    (path, body)  => request(path, { method: "PATCH", body: JSON.stringify(body) }),
  delete:   (path)        => request(path, { method: "DELETE" }),
  postForm: (path, formData) =>
    request(path, { method: "POST", body: formData }),
}

export { BASE_URL, getToken }
