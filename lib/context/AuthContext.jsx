"use client"

import { createContext, useContext, useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { authApi } from "@/lib/api/auth"
import { setUnauthorizedHandler } from "@/lib/api/client"

const AuthContext = createContext(null)

const ROLE_DASHBOARDS = {
  global_admin: "/admin/dashboard",
  school_admin: "/school/dashboard",
  teacher: "/teacher/dashboard",
  student: "/student/dashboard",
}

function setCookie(name, value, days = 1) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString()
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`
}

function deleteCookie(name) {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
}

export function AuthProvider({ children }) {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem("quizerai_user")
    const token = localStorage.getItem("quizerai_token")
    if (stored && token) {
      try {
        setUser(JSON.parse(stored))
      } catch {
        localStorage.removeItem("quizerai_user")
        localStorage.removeItem("quizerai_token")
        deleteCookie("quizerai_token")
      }
    }
    setIsLoading(false)
  }, [])

  const login = useCallback(async (email, password) => {
    const data = await authApi.login(email, password)
    const userData = {
      email,
      role: data.role,
      token: data.access_token,
    }
    localStorage.setItem("quizerai_token", data.access_token)
    localStorage.setItem("quizerai_refresh", data.refresh_token)
    localStorage.setItem("quizerai_user", JSON.stringify(userData))
    // Set cookie so Next.js middleware can protect routes on refresh
    setCookie("quizerai_token", data.access_token, 1)
    setUser(userData)
    const dest = ROLE_DASHBOARDS[data.role] ?? "/"
    router.push(dest)
    return data
  }, [router])

  const logout = useCallback((expired = false) => {
    localStorage.removeItem("quizerai_token")
    localStorage.removeItem("quizerai_refresh")
    localStorage.removeItem("quizerai_user")
    deleteCookie("quizerai_token")
    setUser(null)
    router.push(expired ? "/login?expired=1" : "/login")
  }, [router])

  // Register the logout function as the global 401 handler so that any
  // API call returning 401 (expired token) triggers a clean redirect.
  useEffect(() => {
    setUnauthorizedHandler(() => logout(true))
    return () => setUnauthorizedHandler(null)
  }, [logout])

  const isAuthenticated = Boolean(user)

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuthContext() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuthContext must be used inside AuthProvider")
  return ctx
}
