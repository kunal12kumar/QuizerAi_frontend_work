"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuthContext } from "@/lib/context/AuthContext"

export function useRequireAuth(requiredRole) {
  const { user, isAuthenticated, isLoading } = useAuthContext()
  const router = useRouter()

  useEffect(() => {
    if (isLoading) return
    if (!isAuthenticated) {
      router.replace("/login")
      return
    }
    if (requiredRole && user?.role !== requiredRole) {
      router.replace("/login")
    }
  }, [isAuthenticated, isLoading, requiredRole, router, user])

  return { user, isLoading }
}

export { useAuthContext as useAuth }
