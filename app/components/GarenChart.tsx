"use client";

import { useEffect, useRef, useState } from "react";

type Series = { label: string; values: number[]; color: string; dashed?: boolean; detail?: string };

const PAD = { l: 44, r: 12, t: 16, b: 32 };

export function GarenChart({
  series,
  level,
  onLevel,
  format = (v) => (v >= 1000 ? `${+(v / 1000).toFixed(1)}k` : String(v)),
  label = "E damage by level",
}: {
  series: Series[];
  level: number;
  onLevel: (level: number) => void;
  format?: (v: number) => string;
  label?: string;
}) {
  // Draw at the container's real pixel width so axis text keeps its size on phones.
  const wrap = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(640);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = Math.round(Math.min(280, Math.max(200, W * 0.42)));
  const levels = series[0]?.values.length ?? 0;
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const raw = max / 5;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 2.5, 5, 10].find((m) => m * mag >= raw) ?? 10) * mag;
  const top = Math.ceil(max / step) * step;
  const x = (i: number) => PAD.l + (i / Math.max(1, levels - 1)) * (W - PAD.l - PAD.r);
  const y = (v: number) => H - PAD.b - (v / top) * (H - PAD.t - PAD.b);
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);

  const pick = (clientX: number, el: SVGSVGElement) => {
    const r = el.getBoundingClientRect();
    const px = ((clientX - r.left) / r.width) * W;
    const i = Math.round(((px - PAD.l) / (W - PAD.l - PAD.r)) * (levels - 1));
    onLevel(Math.min(levels, Math.max(1, i + 1)));
  };

  return (
    <div ref={wrap} className="w-full">
    <ul className="flex flex-wrap gap-2 mb-3" aria-hidden="true">
      {series.map((s) => (
        <li
          key={s.label}
          className="flex items-center gap-3 rounded-lg border border-white/5 bg-black/40 px-3 py-2"
        >
          <svg width="28" height="10" className="flex-shrink-0">
            <line x1="1" y1="5" x2="27" y2="5" stroke={s.color} strokeWidth="3" strokeLinecap="round" strokeDasharray={s.dashed ? "6 5" : undefined} />
            <circle cx="14" cy="5" r="3.5" fill={s.color} stroke="#000" strokeWidth="1.5" />
          </svg>
          <span className="leading-tight">
            <span className="block text-sm font-semibold" style={{ color: s.color }}>{s.label}</span>
            {s.detail && <span className="block text-xs text-zinc-500">{s.detail}</span>}
          </span>
          <span className="ml-2 text-right leading-tight">
            <span className="block text-sm font-semibold text-zinc-100 tabular-nums">{format(Math.round(s.values[level - 1]))}</span>
            <span className="block text-[11px] text-zinc-500">Lv {level}</span>
          </span>
        </li>
      ))}
    </ul>
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-auto touch-none select-none cursor-crosshair"
      role="img"
      aria-label={`${label}. ${series.map((s) => `${s.label}: ${format(Math.round(s.values[level - 1]))} at level ${level}`).join(". ")}`}
      onPointerDown={(e) => pick(e.clientX, e.currentTarget)}
      onPointerMove={(e) => e.buttons === 1 && pick(e.clientX, e.currentTarget)}
    >
      {ticks.map((t) => (
        <g key={t}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,0.06)" />
          <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" className="fill-zinc-500 text-[11px]">
            {format(t)}
          </text>
        </g>
      ))}
      {Array.from({ length: levels }, (_, i) => i + 1)
        .filter((l) => l === 1 || l % (W < 420 ? 5 : 3) === 0 || l === levels)
        .map((l) => (
          <text key={l} x={x(l - 1)} y={H - 10} textAnchor="middle" className="fill-zinc-500 text-[11px]">
            {l}
          </text>
        ))}

      <line x1={x(level - 1)} x2={x(level - 1)} y1={PAD.t} y2={H - PAD.b} stroke="rgba(59,130,246,0.35)" strokeWidth={1.5} />

      {series.map((s) => (
        <g key={s.label}>
          <polyline
            fill="none"
            stroke={s.color}
            strokeWidth={2.5}
            strokeLinejoin="round"
            strokeLinecap="round"
            strokeDasharray={s.dashed ? "8 6" : undefined}
            points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
          />
          <circle cx={x(level - 1)} cy={y(s.values[level - 1])} r={5} fill={s.color} stroke="#000" strokeWidth={2} />
        </g>
      ))}
    </svg>
    <p className="text-center text-[11px] text-zinc-500 -mt-1" aria-hidden="true">Champion level</p>
    </div>
  );
}
