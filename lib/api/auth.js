import { apiClient } from "./client"

export const authApi = {
  login: (email, password) =>
    apiClient.post("/api/v1/auth/login", { email, password }),

  requestPasswordReset: (email) =>
    apiClient.post("/api/v1/auth/forgot-password", { email }),

  confirmPasswordReset: (token, new_password) =>
    apiClient.post("/api/v1/auth/reset-password", { token, new_password }),
}
