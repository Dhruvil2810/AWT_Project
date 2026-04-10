"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ADMIN_TABS = [
  { href: "/admin/dashboard", label: "Overview" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/logs", label: "Login Logs" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Admin Panel</h1>
          <p className="text-sm text-[var(--muted-foreground)]">Manage users, activities, and logs</p>
        </div>
        <Link
          href="/dashboard"
          className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition"
        >
          ← Back to App
        </Link>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-1 rounded-xl bg-[var(--muted)] p-1">
        {ADMIN_TABS.map((tab) => {
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex-1 rounded-lg py-2 text-center text-sm font-medium transition ${
                active
                  ? "bg-[var(--accent)] text-white shadow-sm"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {children}
    </div>
  );
}
