"use client"

import DashboardSidebar from "./DashboardSidebar"

export default function DashboardShell({ activeView, onNavigate, children, scrollable = true }) {
  return (
    <div className="flex h-screen overflow-hidden dashboard-bg">
      <DashboardSidebar activeView={activeView} onNavigate={onNavigate} />
      <main
        className={`flex min-h-0 flex-1 flex-col ${scrollable ? "overflow-y-auto" : "overflow-hidden"} p-4 sm:p-6 lg:p-8`}
      >
        {children}
      </main>
    </div>
  )
}
