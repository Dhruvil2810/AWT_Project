"use client";

import { formatDate, getWeekDays, DAY_LABELS } from "@/lib/utils";

/**
 * WeekSelector – Previous / Next week navigation with current range display.
 */
export function WeekSelector({
  weekRef,
  onWeekChange,
}: {
  weekRef: Date;
  onWeekChange: (newRef: Date) => void;
}) {
  const days = getWeekDays(weekRef);
  const start = days[0];
  const end = days[6];

  const label = `${start.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${end.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={() => {
          const d = new Date(weekRef);
          d.setDate(d.getDate() - 7);
          onWeekChange(d);
        }}
        className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-sm font-medium hover:bg-[var(--muted)] transition"
      >
        ← Prev
      </button>
      <span className="text-sm font-semibold text-[var(--foreground)] min-w-[180px] text-center">
        {label}
      </span>
      <button
        onClick={() => {
          const d = new Date(weekRef);
          d.setDate(d.getDate() + 7);
          onWeekChange(d);
        }}
        className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-sm font-medium hover:bg-[var(--muted)] transition"
      >
        Next →
      </button>
    </div>
  );
}

// ============================================================
// Types
// ============================================================

interface Activity {
  id: string;
  name: string;
  type: string;
  color: string;
}

interface LogEntry {
  id: string;
  date: string;
  checked?: boolean | null;
  activityId: string;
}

// ============================================================
// WeeklyGrid – checkbox activities
// ============================================================

export default function WeeklyGrid({
  activities,
  logs,
  weekRef,
  onToggle,
}: {
  activities: Activity[];
  logs: LogEntry[];
  weekRef: Date;
  onToggle: (activityId: string, date: string, checked: boolean) => void;
}) {
  const checkboxActivities = activities.filter((a) => a.type === "checkbox");
  const days = getWeekDays(weekRef);

  if (checkboxActivities.length === 0) {
    return (
      <p className="text-sm text-[var(--muted-foreground)]">
        No checkbox activities yet. Create one above!
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[var(--border)]">
            <th className="py-2 pr-4 text-left font-semibold text-[var(--foreground)]">Activity</th>
            {DAY_LABELS.map((label, i) => (
              <th key={i} className="px-2 py-2 text-center font-semibold text-[var(--muted-foreground)]">
                {label}
              </th>
            ))}
            <th className="pl-4 py-2 text-right font-semibold text-[var(--foreground)]">Progress</th>
          </tr>
        </thead>
        <tbody>
          {checkboxActivities.map((activity) => {
            // Count checked days
            let checkedCount = 0;
            const dayCells = days.map((day, i) => {
              const dateStr = formatDate(day);
              const log = logs.find(
                (l) => l.activityId === activity.id && l.date.startsWith(dateStr)
              );
              const isChecked = log?.checked === true;
              if (isChecked) checkedCount++;

              return (
                <td key={i} className="px-2 py-2 text-center">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onToggle(activity.id, dateStr, !isChecked)}
                    className="h-4 w-4 rounded accent-[var(--accent)] cursor-pointer"
                  />
                </td>
              );
            });

            const pct = Math.round((checkedCount / 7) * 100);

            return (
              <tr key={activity.id} className="border-b border-[var(--border)] hover:bg-[var(--muted)] transition-colors">
                <td className="py-2 pr-4 font-medium flex items-center gap-2">
                  <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: activity.color }} />
                  {activity.name}
                </td>
                {dayCells}
                <td className="pl-4 py-2">
                  <div className="flex items-center gap-2 justify-end">
                    <div className="w-20 h-2 rounded-full bg-[var(--muted)] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: activity.color }}
                      />
                    </div>
                    <span className="text-xs font-semibold w-8 text-right">{pct}%</span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
