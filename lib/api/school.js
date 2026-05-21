import { apiClient } from "./client"

export const schoolApi = {
  list: () => apiClient.get("/api/v1/school/"),
  get: (id) => apiClient.get(`/api/v1/school/${id}`),
  create: (payload) => apiClient.post("/api/v1/school/", payload),
  update: (id, payload) => apiClient.patch(`/api/v1/school/${id}`, payload),
  delete: (id) => apiClient.delete(`/api/v1/school/${id}`),
}
