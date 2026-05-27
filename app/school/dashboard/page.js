"use client"

import { useState } from "react"
import DashboardShell from "@/components/layout/DashboardShell"
import { useRequireAuth } from "@/lib/hooks/useAuth"
import SchoolAdminOverview from "@/components/school-admin/Overview"
import TeacherManagement from "@/components/school-admin/TeacherManagement"
import StudentManagement from "@/components/school-admin/StudentManagement"
import ClassroomBuilder from "@/components/school-admin/ClassroomBuilder"
import InstitutionSettings from "@/components/school-admin/InstitutionSettings"
import NotificationPreferences from "@/components/ui/NotificationPreferences"

function Settings() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-slate-muted">Manage your school admin account settings.</p>
      </div>
      <NotificationPreferences />
    </div>
  )
}
function Help() {
  return <div className="rounded-2xl border border-indigo-deep/10 bg-white p-6 sm:p-8"><h1 className="text-2xl font-semibold text-charcoal">Help & Support</h1><p className="mt-2 text-sm text-slate-muted">Contact <a href="mailto:support@quizerai.com" className="font-medium text-indigo-deep">support@quizerai.com</a></p></div>
}

export default function SchoolDashboardPage() {
  const { isLoading } = useRequireAuth("school_admin")
  const [activeView, setActiveView] = useState("overview")

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center"><svg className="h-8 w-8 animate-spin text-indigo-deep" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" /></svg></div>
  }

  const renderContent = () => {
    switch (activeView) {
      case "teachers": return <TeacherManagement />
      case "students": return <StudentManagement />
      case "classrooms": return <ClassroomBuilder />
      case "institution-settings": return <InstitutionSettings />
      case "settings": return <Settings />
      case "help": return <Help />
      default: return <SchoolAdminOverview onNavigate={setActiveView} />
    }
  }

  return (
    <DashboardShell activeView={activeView} onNavigate={setActiveView}>
      {renderContent()}
    </DashboardShell>
  )
}
