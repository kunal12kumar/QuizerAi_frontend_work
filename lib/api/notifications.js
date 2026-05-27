import { apiClient, BASE_URL, getToken } from "./client"

export const notificationApi = {
  // ── In-app notifications ─────────────────────────────────────────────────

  list: (params = {}) => {
    const qs = new URLSearchParams()
    if (params.skip  !== undefined) qs.set("skip",        String(params.skip))
    if (params.limit !== undefined) qs.set("limit",       String(params.limit))
    if (params.unread_only)         qs.set("unread_only", "true")
    const query = qs.toString()
    return apiClient.get(`/api/v1/notifications/${query ? `?${query}` : ""}`)
  },

  unreadCount: () =>
    apiClient.get("/api/v1/notifications/unread-count"),

  markRead: (id) =>
    apiClient.patch(`/api/v1/notifications/${id}/read`),

  markAllRead: () =>
    apiClient.post("/api/v1/notifications/mark-all-read"),

  // ── Broadcast notifications (global admin) ────────────────────────────────

  listBroadcasts: (params = {}) => {
    const qs = new URLSearchParams()
    if (params.skip  !== undefined) qs.set("skip",  String(params.skip))
    if (params.limit !== undefined) qs.set("limit", String(params.limit))
    const query = qs.toString()
    return apiClient.get(`/api/v1/notifications/broadcast/${query ? `?${query}` : ""}`)
  },

  createBroadcast: (payload) =>
    apiClient.post("/api/v1/notifications/broadcast/", payload),

  // ── Preferences ───────────────────────────────────────────────────────────

  getPreferences: () =>
    apiClient.get("/api/v1/notifications/preferences"),

  updatePreferences: (payload) =>
    apiClient.patch("/api/v1/notifications/preferences", payload),

  // ── Device token (FCM push) ───────────────────────────────────────────────

  registerDeviceToken: (token, platform = "web") =>
    apiClient.post("/api/v1/notifications/device-token", { token, platform }),

  // ── WebSocket URL helper ──────────────────────────────────────────────────

  /**
   * Returns the WebSocket URL for the real-time notification stream,
   * or null if the user is not authenticated.
   *
   * Connect with: new WebSocket(notificationApi.wsUrl())
   */
  wsUrl: () => {
    const token = getToken()
    if (!token) return null
    const wsBase = (BASE_URL ?? "http://localhost:8000").replace(/^http/, "ws")
    return `${wsBase}/api/v1/notifications/ws?token=${encodeURIComponent(token)}`
  },
}
