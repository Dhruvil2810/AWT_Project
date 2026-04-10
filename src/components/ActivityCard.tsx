"use client";

/**
 * ActivityCard – displays a single activity with colored left border,
 * name, type badge, and a delete button.
 */

interface ActivityCardProps {
  id: string;
  name: string;
  type: "duration" | "checkbox";
  color: string;
  onDelete: (id: string) => void;
}

export default function ActivityCard({ id, name, type, color, onDelete }: ActivityCardProps) {
  return (
    <div
      className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-sm hover:shadow-md transition-shadow"
      style={{ borderLeftWidth: 4, borderLeftColor: color }}
    >
      <div className="flex items-center gap-3">
        {/* Color dot */}
        <span
          className="inline-block h-3 w-3 rounded-full"
          style={{ backgroundColor: color }}
        />
        <span className="font-medium text-[var(--card-foreground)]">{name}</span>
        {/* Type badge */}
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
            type === "checkbox"
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
              : "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
          }`}
        >
          {type}
        </span>
      </div>

      {/* Delete button */}
      <button
        onClick={() => onDelete(id)}
        className="rounded-lg p-1.5 text-[var(--muted-foreground)] hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/30 transition"
        aria-label={`Delete ${name}`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  );
}
