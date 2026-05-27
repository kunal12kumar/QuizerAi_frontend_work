"use client"

import { useState } from "react"
import DashboardShell from "@/components/layout/DashboardShell"
import { useRequireAuth } from "@/lib/hooks/useAuth"
import DashboardAnalytics from "@/components/global-admin/DashboardAnalytics"
import SchoolRegistrationForm from "@/components/global-admin/SchoolRegistrationForm"
import ViewAllSchools from "@/components/global-admin/ViewAllSchools"
import PaymentStatus from "@/components/global-admin/PaymentStatus"
import SentNotifications from "@/components/global-admin/SentNotifications"
import NotificationPreferences from "@/components/ui/NotificationPreferences"

function Settings() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-slate-muted">Manage your admin preferences and account options.</p>
      </div>
      <NotificationPreferences />
    </div>
  )
}

function Help() {
  return (
    <div className="rounded-2xl border border-indigo-deep/10 bg-white p-6 sm:p-8">
      <h1 className="text-2xl font-semibold text-charcoal">Help & Support</h1>
      <p className="mt-2 text-sm text-slate-muted">
        Need assistance? Contact support at{" "}
        <a href="mailto:support@quizerai.com" className="font-medium text-indigo-deep hover:underline">
          support@quizerai.com
        </a>
      </p>
    </div>
  )
}

export default function AdminDashboardPage() {
  const { isLoading } = useRequireAuth("global_admin")
  const [activeView, setActiveView] = useState("overview")

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <svg className="h-8 w-8 animate-spin text-indigo-deep" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
      </div>
    )
  }

  const scrollable = activeView !== "payment-status"

  const renderContent = () => {
    switch (activeView) {
      case "school-registration": return <SchoolRegistrationForm />
      case "view-schools": return <ViewAllSchools onBack={() => setActiveView("overview")} />
      case "payment-status": return <PaymentStatus />
      case "notifications": return <SentNotifications />
      case "settings": return <Settings />
      case "help": return <Help />
      default: return <DashboardAnalytics onViewAllSchools={() => setActiveView("view-schools")} />
    }
  }

  return (
    <DashboardShell activeView={activeView} onNavigate={setActiveView} scrollable={scrollable}>
      {renderContent()}
    </DashboardShell>
  )
}
