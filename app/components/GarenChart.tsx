"use client";

import { useEffect, useRef, useState } from "react";

type Marker = { level: number; label: string };
type Series = { label: string; values: number[]; color: string; dashed?: boolean; detail?: string; markers?: Marker[] };

const PAD = { l: 44, r: 12, t: 16, b: 32 };

export function GarenChart({
  series,
  level,
  onLevel,
  format = (v) => (v >= 1000 ? `${+(v / 1000).toFixed(1)}k` : String(v)),
  valueFormat = (v) => Math.round(v).toLocaleString("en-US"),
  label = "E damage by level",
}: {
  series: Series[];
  level: number;
  onLevel: (level: number) => void;
  format?: (v: number) => string; // axis ticks
  valueFormat?: (v: number) => string; // legend and hover readout
  label?: string;
}) {
  // Draw at the container's real pixel width so axis text keeps its size on phones.
  const wrap = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(640);
  const [hover, setHover] = useState<number | null>(null);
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

  const levelAt = (clientX: number, el: SVGSVGElement) => {
    const r = el.getBoundingClientRect();
    const px = ((clientX - r.left) / r.width) * W;
    const i = Math.round(((px - PAD.l) / (W - PAD.l - PAD.r)) * (levels - 1));
    return Math.min(levels, Math.max(1, i + 1));
  };

  // Hover readout: both values at the hovered level plus the items finished there.
  const hv = hover;
  const bought = hv ? series.map((s) => (s.markers ?? []).filter((m) => m.level === hv).map((m) => m.label)) : [];
  const tipLeft = hv ? (x(hv - 1) / W) * 100 : 0;

  return (
    <div ref={wrap} className="w-full">
      <ul className="flex flex-wrap gap-2 mb-3" aria-hidden="true">
        {series.map((s) => (
          <li key={s.label} className="flex items-center gap-3 rounded-lg border border-white/10 bg-black/40 px-3 py-2">
            <svg width="28" height="10" className="flex-shrink-0">
              <line x1="1" y1="5" x2="27" y2="5" stroke={s.color} strokeWidth="3" strokeLinecap="round" strokeDasharray={s.dashed ? "6 5" : undefined} />
              <circle cx="14" cy="5" r="3.5" fill={s.color} stroke="#000" strokeWidth="1.5" />
            </svg>
            <span className="leading-tight">
              <span className="block text-sm font-semibold" style={{ color: s.color }}>{s.label}</span>
              {s.detail && <span className="block text-xs text-zinc-300">{s.detail}</span>}
            </span>
            <span className="ml-2 text-right leading-tight">
              <span className="block text-sm font-semibold text-zinc-100 tabular-nums">{valueFormat(s.values[level - 1])}</span>
              <span className="block text-xs text-zinc-400">Lv {level}</span>
            </span>
          </li>
        ))}
        {series.some((s) => s.markers?.length) && (
          <li className="flex items-center gap-2 px-1 text-xs text-zinc-300">
            <svg width="10" height="10" aria-hidden="true">
              <rect x="1.5" y="1.5" width="7" height="7" transform="rotate(45 5 5)" fill="none" stroke="#e4e4e7" strokeWidth="1.5" />
            </svg>
            Item finished
          </li>
        )}
      </ul>

      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto touch-none select-none cursor-crosshair"
          role="img"
          aria-label={`${label}. ${series.map((s) => `${s.label}: ${valueFormat(s.values[level - 1])} at level ${level}`).join(". ")}`}
          onPointerDown={(e) => onLevel(levelAt(e.clientX, e.currentTarget))}
          onPointerMove={(e) => {
            const lv = levelAt(e.clientX, e.currentTarget);
            if (e.pointerType === "mouse") setHover(lv);
            if (e.buttons === 1) onLevel(lv);
          }}
          onPointerLeave={() => setHover(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,0.07)" />
              <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" className="fill-zinc-400 text-xs">
                {format(t)}
              </text>
            </g>
          ))}
          {Array.from({ length: levels }, (_, i) => i + 1)
            .filter((l) => l === 1 || l % (W < 420 ? 5 : 3) === 0 || l === levels)
            .map((l) => (
              <text key={l} x={x(l - 1)} y={H - 10} textAnchor="middle" className="fill-zinc-400 text-xs">
                {l}
              </text>
            ))}

          <line x1={x(level - 1)} x2={x(level - 1)} y1={PAD.t} y2={H - PAD.b} stroke="rgba(59,130,246,0.4)" strokeWidth={1.5} />
          {hv && hv !== level && (
            <line x1={x(hv - 1)} x2={x(hv - 1)} y1={PAD.t} y2={H - PAD.b} stroke="rgba(255,255,255,0.25)" strokeDasharray="3 3" />
          )}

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
              {[...new Set((s.markers ?? []).map((m) => m.level))].map((lv) => (
                <rect
                  key={lv}
                  x={x(lv - 1) - 4}
                  y={y(s.values[lv - 1]) - 4}
                  width={8}
                  height={8}
                  transform={`rotate(45 ${x(lv - 1)} ${y(s.values[lv - 1])})`}
                  fill="#000"
                  stroke={s.color}
                  strokeWidth={1.75}
                />
              ))}
              <circle cx={x(level - 1)} cy={y(s.values[level - 1])} r={5} fill={s.color} stroke="#000" strokeWidth={2} />
            </g>
          ))}
        </svg>

        {hv && (
          <div
            className="pointer-events-none absolute top-1 z-10 -translate-x-1/2 rounded-md border border-white/10 bg-[#0d0d0d]/95 px-3 py-2 text-xs shadow-xl whitespace-nowrap"
            style={{ left: `${Math.min(85, Math.max(15, tipLeft))}%` }}
          >
            <span className="block font-bold text-zinc-100 mb-1">Level {hv}</span>
            {series.map((s, i) => (
              <span key={s.label} className="block tabular-nums" style={{ color: s.color }}>
                {s.label}: {valueFormat(s.values[hv - 1])}
                {bought[i]?.length ? <span className="text-zinc-300"> · buys {bought[i].join(", ")}</span> : null}
              </span>
            ))}
          </div>
        )}
      </div>
      <p className="text-center text-xs text-zinc-400 mt-0.5" aria-hidden="true">Champion level (click or drag to change)</p>
    </div>
  );
}
