"use client";

import { useState } from "react";
import { formatDate, getWeekDays, calcDuration } from "@/lib/utils";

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
  startTime?: string | null;
  endTime?: string | null;
  duration?: number | null;
  activityId: string;
}

// ============================================================
// DurationInput – form for logging duration-type activities
// ============================================================

export default function DurationInput({
  activities,
  logs,
  weekRef,
  onSave,
}: {
  activities: Activity[];
  logs: LogEntry[];
  weekRef: Date;
  onSave: (activityId: string, date: string, startTime: string, endTime: string, duration: number) => void;
}) {
  const durationActivities = activities.filter((a) => a.type === "duration");

  const [selectedActivity, setSelectedActivity] = useState("");
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date()));
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [saving, setSaving] = useState(false);

  const days = getWeekDays(weekRef);

  if (durationActivities.length === 0) {
    return (
      <p className="text-sm text-[var(--muted-foreground)]">
        No duration activities yet. Create one above!
      </p>
    );
  }

  // Calculate total durations per activity for the week
  const weekTotals: Record<string, number> = {};
  for (const log of logs) {
    if (log.duration && log.duration > 0) {
      weekTotals[log.activityId] = (weekTotals[log.activityId] || 0) + log.duration;
    }
  }

  const computedDuration =
    startTime && endTime ? calcDuration(startTime, endTime) : 0;

  const handleSubmit = async () => {
    if (!selectedActivity || !selectedDate || !startTime || !endTime) return;
    if (computedDuration <= 0) return;
    setSaving(true);
    await onSave(selectedActivity, selectedDate, startTime, endTime, computedDuration);
    // Reset time inputs after save
    setStartTime("");
    setEndTime("");
    setSaving(false);
  };

  return (
    <div className="space-y-4">
      {/* Entry form */}
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1">Activity</label>
          <select
            value={selectedActivity}
            onChange={(e) => setSelectedActivity(e.target.value)}
            className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          >
            <option value="">Select…</option>
            {durationActivities.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1">Date</label>
          <select
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          >
            {days.map((d) => {
              const ds = formatDate(d);
              return (
                <option key={ds} value={ds}>
                  {d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                </option>
              );
            })}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1">Start</label>
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1">End</label>
          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          />
        </div>

        <div className="flex items-end gap-3">
          {computedDuration > 0 && (
            <span className="text-sm font-semibold text-[var(--accent)]">
              {computedDuration} min
            </span>
          )}
          <button
            onClick={handleSubmit}
            disabled={saving || computedDuration <= 0 || !selectedActivity}
            className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50 transition"
          >
            {saving ? "Saving…" : "Log"}
          </button>
        </div>
      </div>

      {/* Weekly totals per duration activity */}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {durationActivities.map((a) => {
          const total = weekTotals[a.id] || 0;
          const hours = Math.floor(total / 60);
          const mins = total % 60;
          return (
            <div
              key={a.id}
              className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-3"
              style={{ borderLeftWidth: 4, borderLeftColor: a.color }}
            >
              <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: a.color }} />
              <div>
                <p className="text-sm font-medium">{a.name}</p>
                <p className="text-xs text-[var(--muted-foreground)]">
                  {hours > 0 ? `${hours}h ` : ""}{mins}m this week
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
