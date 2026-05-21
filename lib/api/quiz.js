import { apiClient } from "./client"

export const quizApi = {
  listBySchool: (schoolId) => apiClient.get(`/api/v1/school/quiz/school/${schoolId}`),
  get: (id) => apiClient.get(`/api/v1/school/quiz/${id}`),
  create: (payload) => apiClient.post("/api/v1/school/quiz/", payload),
  update: (id, payload) => apiClient.patch(`/api/v1/school/quiz/${id}`, payload),
  delete: (id) => apiClient.delete(`/api/v1/school/quiz/${id}`),
  startAttempt: (quizId) => apiClient.post(`/api/v1/school/quiz/${quizId}/attempt`),
  submitAttempt: (quizId, answers) =>
    apiClient.post(`/api/v1/school/quiz/${quizId}/attempt/submit`, answers),
  getStudentProgress: (studentId) =>
    apiClient.get(`/api/v1/school/learn/student/${studentId}/progress`),
}
