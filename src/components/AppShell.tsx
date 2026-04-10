"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

/** Routes that should NOT render the main app shell (navbar + sidebar) */
const NO_SHELL_PREFIXES = ["/login"];

/**
 * Client component that conditionally wraps content with the main app chrome
 * (Navbar + Sidebar) based on the current route.
 */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const noShell = NO_SHELL_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  if (noShell) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-4 md:p-8 min-h-[calc(100vh-52px)]">
          {children}
        </main>
      </div>
    </>
  );
}
