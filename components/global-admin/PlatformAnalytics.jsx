"use client"

import StatCard from "@/components/ui/StatCard"
import GrowthChart from "@/components/ui/GrowthChart"

const registrationData = {
  daily: { labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], values: [4, 7, 5, 9, 11, 6, 8] },
  weekly: { labels: ["W1", "W2", "W3", "W4", "W5", "W6"], values: [18, 24, 21, 32, 28, 35] },
  monthly: { labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], values: [42, 58, 65, 78, 92, 108] },
}

const quizData = {
  daily: { labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], values: [120, 240, 185, 310, 280, 195, 160] },
  weekly: { labels: ["W1", "W2", "W3", "W4", "W5", "W6"], values: [820, 1100, 960, 1380, 1260, 1540] },
  monthly: { labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], values: [3800, 5200, 6100, 7400, 8900, 10200] },
}

export default function PlatformAnalytics() {
  return (
    <div className="w-full min-w-0">
      <header className="dashboard-fade-in mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">Platform Analytics</h2>
        <p className="mt-1 text-sm text-slate-muted">Comprehensive view of platform-wide activity and growth</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Students" value={30248} subtext="+1,240 this month" accent="from-indigo-deep to-indigo-mid" glow="shadow-[0_8px_24px_rgba(37,32,100,0.18)]" delay={0} icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />} />
        <StatCard label="Total Teachers" value={1842} subtext="+64 this month" accent="from-aqua to-aqua-light" glow="shadow-glow-aqua" delay={80} icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />} />
        <StatCard label="Quizzes Generated" value="1.02M" subtext="AI-powered" accent="from-indigo-deep to-aqua" glow="shadow-[0_8px_24px_rgba(44,194,202,0.2)]" delay={160} icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />} />
        <StatCard label="AI Tutor Sessions" value={92140} subtext="+8,200 this month" accent="from-charcoal to-indigo-deep" glow="shadow-[0_8px_24px_rgba(21,20,20,0.15)]" delay={240} icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <GrowthChart title="Institution Registration Growth" data={registrationData} />
        <GrowthChart title="Quiz Activity" subtitle="Total quizzes created and attempted" data={quizData} />
      </div>
    </div>
  )
}
