import { apiClient } from "./client"

export const adminApi = {
  list: () => apiClient.get("/api/v1/admin/"),
  get: (id) => apiClient.get(`/api/v1/admin/${id}`),
  create: (payload) => apiClient.post("/api/v1/admin/", payload),
  update: (id, payload) => apiClient.patch(`/api/v1/admin/${id}`, payload),
  delete: (id) => apiClient.delete(`/api/v1/admin/${id}`),
}
