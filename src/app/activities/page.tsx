"use client";

/**
 * /activities page – Create activities, manage them, log checkbox & duration data.
 */

import { useState, useEffect, useCallback } from "react";
import ActivityCard from "@/components/ActivityCard";
import WeeklyGrid, { WeekSelector } from "@/components/WeeklyGrid";
import DurationInput from "@/components/DurationInput";
import { formatDate, getWeekRange } from "@/lib/utils";

// ============================================================
// Types
// ============================================================

interface Activity {
  id: string;
  name: string;
  type: "duration" | "checkbox";
  color: string;
}

interface LogEntry {
  id: string;
  date: string;
  checked?: boolean | null;
  startTime?: string | null;
  endTime?: string | null;
  duration?: number | null;
  activityId: string;
}

// ============================================================
// Predefined colors for the color picker
// ============================================================
const COLOR_OPTIONS = [
  "#6366f1", "#8b5cf6", "#ec4899", "#ef4444",
  "#f97316", "#eab308", "#22c55e", "#14b8a6",
  "#06b6d4", "#3b82f6",
];

// ============================================================
// Page component
// ============================================================

export default function ActivitiesPage() {
  // ---- Form state ----
  const [name, setName] = useState("");
  const [type, setType] = useState<"duration" | "checkbox">("checkbox");
  const [color, setColor] = useState(COLOR_OPTIONS[0]);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // ---- Data state ----
  const [activities, setActivities] = useState<Activity[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  // ---- Week navigation ----
  const [weekRef, setWeekRef] = useState(new Date());

  // ----------------------------------------------------------
  // Fetch activities
  // ----------------------------------------------------------
  const fetchActivities = useCallback(async () => {
    const res = await fetch("/api/activities");
    if (res.ok) {
      const data: Activity[] = await res.json();
      setActivities(data);
    }
  }, []);

  // ----------------------------------------------------------
  // Fetch logs for the selected week
  // ----------------------------------------------------------
  const fetchLogs = useCallback(async () => {
    const { start } = getWeekRange(weekRef);
    const res = await fetch(`/api/logs?weekStart=${formatDate(start)}`);
    if (res.ok) {
      const data: LogEntry[] = await res.json();
      setLogs(data);
    }
  }, [weekRef]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // ----------------------------------------------------------
  // Create activity
  // ----------------------------------------------------------
  const handleCreate = async () => {
    if (!name.trim()) return;
    setSaving(true);
    setSuccessMsg("");
    try {
      const res = await fetch("/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), type, color }),
      });
      if (res.ok) {
        setName("");
        setType("checkbox");
        setColor(COLOR_OPTIONS[0]);
        setSuccessMsg("Activity created!");
        setTimeout(() => setSuccessMsg(""), 3000);
        await fetchActivities();
      }
    } finally {
      setSaving(false);
    }
  };

  // ----------------------------------------------------------
  // Delete activity
  // ----------------------------------------------------------
  const handleDelete = async (id: string) => {
    await fetch(`/api/activities/${id}`, { method: "DELETE" });
    await fetchActivities();
    await fetchLogs(); // refresh logs since cascade delete removes them
  };

  // ----------------------------------------------------------
  // Toggle checkbox log
  // ----------------------------------------------------------
  const handleCheckboxToggle = async (activityId: string, date: string, checked: boolean) => {
    await fetch("/api/logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ activityId, date, checked }),
    });
    await fetchLogs();
  };

  // ----------------------------------------------------------
  // Save duration log
  // ----------------------------------------------------------
  const handleDurationSave = async (
    activityId: string,
    date: string,
    startTime: string,
    endTime: string,
    duration: number
  ) => {
    await fetch("/api/logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ activityId, date, startTime, endTime, duration }),
    });
    await fetchLogs();
  };

  // ==========================================================
  // Render
  // ==========================================================

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Page heading */}
      <h2 className="text-2xl font-bold">Activities</h2>

      {/* -------- Create Activity Form -------- */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold">Create Activity</h3>
        <div className="flex flex-wrap items-end gap-4">
          {/* Name */}
          <div className="flex-1 min-w-[180px]">
            <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Reading, Workout…"
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>

          {/* Type */}
          <div>
            <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1">
              Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as "duration" | "checkbox")}
              className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            >
              <option value="checkbox">Checkbox</option>
              <option value="duration">Duration</option>
            </select>
          </div>

          {/* Color picker */}
          <div>
            <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1">
              Color
            </label>
            <div className="flex gap-1.5">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`h-7 w-7 rounded-full border-2 transition ${
                    color === c ? "border-[var(--foreground)] scale-110" : "border-transparent"
                  }`}
                  style={{ backgroundColor: c }}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>
          </div>

          {/* Save */}
          <button
            onClick={handleCreate}
            disabled={saving || !name.trim()}
            className="rounded-lg bg-[var(--accent)] px-5 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50 transition"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>

        {/* Success message */}
        {successMsg && (
          <p className="mt-3 text-sm font-medium text-emerald-600 dark:text-emerald-400">
            {successMsg}
          </p>
        )}
      </section>

      {/* -------- Activity List -------- */}
      <section className="space-y-3">
        <h3 className="text-lg font-semibold">Your Activities</h3>
        {activities.length === 0 ? (
          <p className="text-sm text-[var(--muted-foreground)]">No activities yet.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {activities.map((a) => (
              <ActivityCard
                key={a.id}
                id={a.id}
                name={a.name}
                type={a.type}
                color={a.color}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </section>

      {/* -------- Week Selector -------- */}
      <div className="flex justify-center">
        <WeekSelector weekRef={weekRef} onWeekChange={setWeekRef} />
      </div>

      {/* -------- Checkbox Weekly Grid -------- */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold">Checkbox Habits</h3>
        <WeeklyGrid
          activities={activities}
          logs={logs}
          weekRef={weekRef}
          onToggle={handleCheckboxToggle}
        />
      </section>

      {/* -------- Duration Entry -------- */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold">Duration Logs</h3>
        <DurationInput
          activities={activities}
          logs={logs}
          weekRef={weekRef}
          onSave={handleDurationSave}
        />
      </section>
    </div>
  );
}
