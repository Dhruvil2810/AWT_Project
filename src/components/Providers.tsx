"use client";

import { ThemeProvider } from "next-themes";
import { ReactNode } from "react";

/**
 * Wraps the app with next-themes ThemeProvider.
 * Extracted into a client component so layout.tsx stays a server component.
 */
export default function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      {children}
    </ThemeProvider>
  );
}
