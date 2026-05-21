import { apiClient } from "./client"

export const authApi = {
  login: (email, password) =>
    apiClient.post("/api/v1/admin/auth/login", { email, password }),

  requestPasswordReset: (email) =>
    apiClient.post("/api/v1/admin/auth/password-reset/request", { email }),

  confirmPasswordReset: (token, new_password) =>
    apiClient.post("/api/v1/admin/auth/password-reset/confirm", { token, new_password }),
}
