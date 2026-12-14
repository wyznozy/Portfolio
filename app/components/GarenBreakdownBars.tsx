"use client";

import type { BreakdownRow } from "../data/garen";

// Colors for the sources, in row order: E base, base AD, then up to six items.
const COLORS = ["#52525b", "#a1a1aa", "#3b82f6", "#22c55e", "#f59e0b", "#ec4899", "#8b5cf6", "#14b8a6"];

// Two stacked bars (current E, new E) showing how much each source adds to one spin.
export function GarenBreakdownBars({ rows, max }: { rows: BreakdownRow[]; max: number }) {
  const shown = rows.map((r, i) => ({ ...r, color: COLORS[i % COLORS.length] })).filter((r) => r.current > 0 || r.next > 0);
  const bar = (k: "current" | "next", title: string) => {
    const total = shown.reduce((t, r) => t + r[k], 0);
    return (
      <div>
        <div className="flex justify-between text-xs text-zinc-300 mb-1">
          <span>{title}</span>
          <span className="tabular-nums font-semibold text-zinc-100">{total.toFixed(1)} per spin</span>
        </div>
        <div className="h-5 w-full rounded bg-white/5 overflow-hidden flex" role="img" aria-label={`${title}: ${total.toFixed(1)} per spin`}>
          {shown.map((r) =>
            r[k] > 0 ? (
              <div
                key={r.label}
                title={`${r.label}: ${r[k].toFixed(1)}`}
                style={{ width: `${(r[k] / max) * 100}%`, background: r.color }}
                className="h-full border-r border-black/60 last:border-r-0"
              />
            ) : null,
          )}
        </div>
      </div>
    );
  };
  return (
    <div className="space-y-3">
      {bar("current", "Current E")}
      {bar("next", "New E")}
      <ul className="flex flex-wrap gap-x-3 gap-y-1 pt-1">
        {shown.map((r) => (
          <li key={r.label} className="flex items-center gap-1.5 text-xs text-zinc-300">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: r.color }} />
            {r.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
