"use client"

import DashboardSidebar from "./DashboardSidebar"
import NotificationBell from "@/components/ui/NotificationBell"

export default function DashboardShell({ activeView, onNavigate, children, scrollable = true }) {
  return (
    <div className="flex h-screen overflow-hidden dashboard-bg">
      <DashboardSidebar activeView={activeView} onNavigate={onNavigate} />

      {/* Right column: top bar + scrollable content */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="flex shrink-0 items-center justify-end gap-3 border-b border-indigo-deep/8 bg-white px-4 py-2.5 sm:px-6">
          <NotificationBell />
        </header>

        {/* Main content */}
        <main
          className={`flex min-h-0 flex-1 flex-col ${
            scrollable ? "overflow-y-auto" : "overflow-hidden"
          } p-4 sm:p-6 lg:p-8`}
        >
          {children}
        </main>
      </div>
    </div>
  )
}
