import { apiClient } from "./client"

export const classroomApi = {
  listBySchool: (schoolId) => apiClient.get(`/api/v1/school/classroom/school/${schoolId}`),
  get: (id) => apiClient.get(`/api/v1/school/classroom/${id}`),
  create: (payload) => apiClient.post("/api/v1/school/classroom/", payload),
  update: (id, payload) => apiClient.patch(`/api/v1/school/classroom/${id}`, payload),
  delete: (id) => apiClient.delete(`/api/v1/school/classroom/${id}`),
  getMaterials: (classroomId) =>
    apiClient.get(`/api/v1/school/learn/classroom/${classroomId}/materials`),
}
