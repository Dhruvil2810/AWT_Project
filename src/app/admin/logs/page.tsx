"use client";

import { useEffect, useState } from "react";

interface LoginEntry {
  id: string;
  loginTime: string;
  ipAddress: string;
  device: string;
  user: { id: string; username: string; email: string } | null;
}

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<LoginEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/logs")
      .then((r) => (r.ok ? r.json() : []))
      .then(setLogs)
      .catch(() => setLogs([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <span className="text-sm text-[var(--muted-foreground)]">Loading login logs…</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-[var(--muted-foreground)]">
        {logs.length} login event{logs.length !== 1 ? "s" : ""} (most recent 200)
      </p>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--muted)]">
              <th className="px-4 py-3 text-left font-semibold text-[var(--muted-foreground)]">User</th>
              <th className="px-4 py-3 text-left font-semibold text-[var(--muted-foreground)]">Time</th>
              <th className="px-4 py-3 text-left font-semibold text-[var(--muted-foreground)] hidden md:table-cell">IP Address</th>
              <th className="px-4 py-3 text-left font-semibold text-[var(--muted-foreground)] hidden lg:table-cell">Device</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-[var(--muted-foreground)]">
                  No login events recorded yet.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--muted)] transition">
                  <td className="px-4 py-3">
                    {log.user ? (
                      <div>
                        <p className="font-medium">{log.user.username}</p>
                        <p className="text-xs text-[var(--muted-foreground)]">{log.user.email}</p>
                      </div>
                    ) : (
                      <span className="text-[var(--muted-foreground)]">Deleted user</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[var(--muted-foreground)]">
                    {new Date(log.loginTime).toLocaleString("en-US", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </td>
                  <td className="px-4 py-3 text-[var(--muted-foreground)] hidden md:table-cell font-mono text-xs">
                    {log.ipAddress}
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <span
                      className="inline-block max-w-xs truncate text-xs text-[var(--muted-foreground)]"
                      title={log.device}
                    >
                      {log.device}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
