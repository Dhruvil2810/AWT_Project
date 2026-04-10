"use client";

/**
 * /dashboard page – Weekly statistics with charts and KPI cards.
 * Uses Recharts for visualizations and a motivational image slider at the top.
 */

import { useState, useEffect, useCallback, useRef } from "react";
import { WeekSelector } from "@/components/WeeklyGrid";
import { DurationBarChart, CheckboxPieChart } from "@/components/Charts";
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
  activity?: Activity;
}

// ============================================================
// KPI stat card helper
// ============================================================

function StatCard({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wider text-[var(--muted-foreground)]">{label}</p>
      <p className="mt-1 text-3xl font-bold" style={accent ? { color: accent } : undefined}>
        {value}
      </p>
      {sub && <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">{sub}</p>}
    </div>
  );
}

// ============================================================
// Motivational image slider
// ============================================================

const SLIDES = [
  { src: "/motivation/slide1.svg", alt: "Success is the sum of small efforts" },
  { src: "/motivation/slide2.svg", alt: "The secret of getting ahead is getting started" },
  { src: "/motivation/slide3.svg", alt: "Excellence is a habit" },
  { src: "/motivation/slide4.svg", alt: "A journey of a thousand miles begins with a single step" },
];

function MotivationSlider() {
  const [current, setCurrent] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const next = useCallback(() => setCurrent((c) => (c + 1) % SLIDES.length), []);
  const prev = () => setCurrent((c) => (c - 1 + SLIDES.length) % SLIDES.length);

  // Auto-advance every 5 seconds
  useEffect(() => {
    timerRef.current = setInterval(next, 5000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [next]);

  const resetTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(next, 5000);
  };

  const goTo = (i: number) => { setCurrent(i); resetTimer(); };
  const handlePrev = () => { prev(); resetTimer(); };
  const handleNext = () => { next(); resetTimer(); };

  return (
    <div className="relative w-full overflow-hidden rounded-2xl shadow-md" style={{ aspectRatio: "800/300" }}>
      {/* Slides */}
      {SLIDES.map((slide, i) => (
        <img
          key={slide.src}
          src={slide.src}
          alt={slide.alt}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
            i === current ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden={i !== current}
        />
      ))}

      {/* Prev / Next buttons */}
      <button
        onClick={handlePrev}
        className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-black/30 text-white hover:bg-black/50 transition flex items-center justify-center backdrop-blur-sm"
        aria-label="Previous slide"
      >
        ‹
      </button>
      <button
        onClick={handleNext}
        className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-black/30 text-white hover:bg-black/50 transition flex items-center justify-center backdrop-blur-sm"
        aria-label="Next slide"
      >
        ›
      </button>

      {/* Dot indicators */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className={`h-2 rounded-full transition-all ${
              i === current ? "w-6 bg-white" : "w-2 bg-white/50 hover:bg-white/75"
            }`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

// ============================================================
// Dashboard page
// ============================================================

export default function DashboardPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [weekRef, setWeekRef] = useState(new Date());
  const [loading, setLoading] = useState(true);

  // Fetch activities
  const fetchActivities = useCallback(async () => {
    const res = await fetch("/api/activities");
    if (res.ok) setActivities(await res.json());
  }, []);

  // Fetch logs for the selected week
  const fetchLogs = useCallback(async () => {
    const { start } = getWeekRange(weekRef);
    const res = await fetch(`/api/logs?weekStart=${formatDate(start)}`);
    if (res.ok) setLogs(await res.json());
  }, [weekRef]);

  useEffect(() => {
    Promise.all([fetchActivities(), fetchLogs()]).finally(() => setLoading(false));
  }, [fetchActivities, fetchLogs]);

  // ----------------------------------------------------------
  // Compute statistics
  // ----------------------------------------------------------

  // Duration activities
  const durationActivities = activities.filter((a) => a.type === "duration");
  const checkboxActivities = activities.filter((a) => a.type === "checkbox");

  // Total weekly duration in minutes
  const totalDuration = logs.reduce((sum, l) => sum + (l.duration ?? 0), 0);
  const totalHours = Math.floor(totalDuration / 60);
  const totalMins = totalDuration % 60;

  // Checkbox completion %
  let totalChecked = 0;
  let totalPossible = 0;
  for (const act of checkboxActivities) {
    const actLogs = logs.filter((l) => l.activityId === act.id);
    const checkedCount = actLogs.filter((l) => l.checked === true).length;
    totalChecked += checkedCount;
    totalPossible += 7; // 7 days in a week
  }
  const checkboxPct = totalPossible > 0 ? Math.round((totalChecked / totalPossible) * 100) : 0;

  // Weekly efficiency: (productive minutes / (168 * 60)) * 100
  const WEEK_MINUTES = 168 * 60;
  const efficiencyScore = totalDuration > 0 ? ((totalDuration / WEEK_MINUTES) * 100).toFixed(1) : "0.0";

  // ---- Bar chart data (duration per activity) ----
  const durationChartData = durationActivities.map((a) => {
    const mins = logs
      .filter((l) => l.activityId === a.id && l.duration)
      .reduce((s, l) => s + (l.duration ?? 0), 0);
    return { name: a.name, minutes: mins, color: a.color };
  });

  // ---- Pie chart data (checkbox completion per activity) ----
  const checkboxChartData = checkboxActivities.map((a) => {
    const actLogs = logs.filter((l) => l.activityId === a.id);
    const checked = actLogs.filter((l) => l.checked === true).length;
    const pct = Math.round((checked / 7) * 100);
    return { name: a.name, value: pct, color: a.color };
  });

  // ==========================================================
  // Render
  // ==========================================================

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <span className="text-sm text-[var(--muted-foreground)]">Loading dashboard…</span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <h2 className="text-2xl font-bold">Dashboard</h2>

      {/* Motivational slider */}
      <MotivationSlider />

      {/* Week selector */}
      <div className="flex justify-center">
        <WeekSelector weekRef={weekRef} onWeekChange={setWeekRef} />
      </div>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Weekly Duration"
          value={`${totalHours}h ${totalMins}m`}
          sub="Total tracked time"
          accent="#6366f1"
        />
        <StatCard
          label="Checkbox Completion"
          value={`${checkboxPct}%`}
          sub={`${totalChecked} / ${totalPossible} checks`}
          accent="#22c55e"
        />
        <StatCard
          label="Efficiency Score"
          value={`${efficiencyScore}%`}
          sub="Productive time / 168 hrs"
          accent="#f97316"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Duration bar chart */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold">Duration per Activity</h3>
          <DurationBarChart data={durationChartData} />
        </section>

        {/* Checkbox pie chart */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold">Checkbox Completion</h3>
          <CheckboxPieChart data={checkboxChartData} />
        </section>
      </div>
    </div>
  );
}
