"use client";

/**
 * Charts component for the Dashboard page.
 * Uses Recharts for bar and pie charts.
 */

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

// ============================================================
// Types
// ============================================================

interface DurationChartData {
  name: string;
  minutes: number;
  color: string;
}

interface CheckboxChartData {
  name: string;
  value: number;
  color: string;
}

// ============================================================
// DurationBarChart – bar chart of duration per activity
// ============================================================

export function DurationBarChart({ data }: { data: DurationChartData[] }) {
  if (data.length === 0) {
    return <p className="text-sm text-[var(--muted-foreground)]">No duration data this week.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
        <YAxis tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} label={{ value: "minutes", angle: -90, position: "insideLeft", fontSize: 12, fill: "var(--muted-foreground)" }} />
        <Tooltip
          contentStyle={{
            backgroundColor: "var(--card)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            fontSize: 12,
          }}
        />
        <Bar dataKey="minutes" radius={[6, 6, 0, 0]}>
          {data.map((entry, index) => (
            <Cell key={index} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ============================================================
// CheckboxPieChart – pie chart of checkbox completion
// ============================================================

export function CheckboxPieChart({ data }: { data: CheckboxChartData[] }) {
  if (data.length === 0) {
    return <p className="text-sm text-[var(--muted-foreground)]">No checkbox data this week.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={100}
          innerRadius={50}
          paddingAngle={2}
          label={({ name, value }) => `${name}: ${value}%`}
          labelLine={false}
        >
          {data.map((entry, index) => (
            <Cell key={index} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: "var(--card)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            fontSize: 12,
          }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
