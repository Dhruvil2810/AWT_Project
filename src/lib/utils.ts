/**
 * Utility helpers for LifeTrack Local MVP
 */

/** The single hard-coded user id used throughout the app */
export const DEFAULT_USER_ID = "test-user-id";

/**
 * Return the Monday-to-Sunday Date range for a week that contains `refDate`.
 * Week starts on Monday (ISO standard).
 */
export function getWeekRange(refDate: Date): { start: Date; end: Date } {
  const d = new Date(refDate);
  const day = d.getDay(); // 0=Sun … 6=Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;

  const start = new Date(d);
  start.setDate(d.getDate() + diffToMonday);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

/** Format a Date as YYYY-MM-DD using LOCAL time (avoids UTC date-shift) */
export function formatDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Pretty range label e.g. "Mar 3 – Mar 9, 2026" */
export function weekLabel(start: Date, end: Date): string {
  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  const s = start.toLocaleDateString("en-US", opts);
  const e = end.toLocaleDateString("en-US", { ...opts, year: "numeric" });
  return `${s} – ${e}`;
}

/** Calculate duration in minutes between two HH:mm strings */
export function calcDuration(startTime: string, endTime: string): number {
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);
  return eh * 60 + em - (sh * 60 + sm);
}

/** Day labels for the weekly grid (Mon–Sun) */
export const DAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"] as const;

/**
 * Return an array of 7 Date objects (Mon→Sun) for the week containing refDate.
 */
export function getWeekDays(refDate: Date): Date[] {
  const { start } = getWeekRange(refDate);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

/** Clamp a value between min and max */
export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}
