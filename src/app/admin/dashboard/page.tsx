"use client";

import { useEffect, useState } from "react";

interface Stats {
  totalUsers: number;
  totalActivities: number;
  totalLogs: number;
}

interface AdminMe {
  id: string;
  username: string;
  email: string;
  role: "admin" | "user";
}

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm flex items-center gap-4">
      <div
        className="h-12 w-12 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: `${color}20`, color }}
      >
        {icon}
      </div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--muted-foreground)]">{label}</p>
        <p className="text-3xl font-bold mt-0.5">{value}</p>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [adminMe, setAdminMe] = useState<AdminMe | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/stats").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/me").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([statsData, meData]) => {
        setStats(statsData);
        setAdminMe(meData);
      })
      .catch(() => {
        setStats(null);
        setAdminMe(null);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <span className="text-sm text-[var(--muted-foreground)]">Loading stats…</span>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="rounded-xl bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-600 dark:text-red-400">
        Failed to load statistics.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Users"
          value={stats.totalUsers}
          color="#22c55e"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          }
        />
        <StatCard
          label="Total Activities"
          value={stats.totalActivities}
          color="#3b82f6"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 012-2h2a2 2 0 012 2M9 5h6" />
            </svg>
          }
        />
        <StatCard
          label="Total Logs"
          value={stats.totalLogs}
          color="#f97316"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          }
        />
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
        <h3 className="text-lg font-semibold mb-2">System Overview</h3>
        <p className="text-sm text-[var(--muted-foreground)]">
          LifeTrack is running with MongoDB. All data is persisted locally.
        </p>
        {adminMe && (
          <p className="mt-2 text-xs text-[var(--muted-foreground)]">
            Signed in as {adminMe.username} ({adminMe.email})
          </p>
        )}
        <div className="mt-4 grid grid-cols-3 gap-4 text-center">
          <div className="rounded-xl bg-[var(--muted)] p-3">
            <p className="text-2xl font-bold text-[var(--accent)]">{stats.totalUsers}</p>
            <p className="text-xs text-[var(--muted-foreground)]">Registered Users</p>
          </div>
          <div className="rounded-xl bg-[var(--muted)] p-3">
            <p className="text-2xl font-bold text-blue-500">{stats.totalActivities}</p>
            <p className="text-xs text-[var(--muted-foreground)]">Activities</p>
          </div>
          <div className="rounded-xl bg-[var(--muted)] p-3">
            <p className="text-2xl font-bold text-orange-500">{stats.totalLogs}</p>
            <p className="text-xs text-[var(--muted-foreground)]">Log Entries</p>
          </div>
        </div>
      </div>
    </div>
  );
}
