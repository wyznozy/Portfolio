"use client";

import { motion } from "framer-motion";
import { useCallback, useMemo, useState } from "react";
import {
  ITEMS,
  ITEM_LIST,
  PRESETS,
  TARGETS,
  calcE,
  eBreakdown,
  eRank,
  type CalcResult,
  type ItemId,
} from "../data/garen";
import { GarenChart } from "./GarenChart";

type Slot = ItemId | "";
type Ratios = "current" | "new";
type Build = { slots: Slot[]; buyAt: number[]; ratios: Ratios };

// Default level each slot is finished at (estimated average timeline).
const DEFAULT_BUY_AT = [9, 12, 12, 15, 17, 19];

const LEVELS = Array.from({ length: 20 }, (_, i) => i + 1);
const BUILD_STYLE = [
  { label: "Build A", color: "#3b82f6", text: "text-blue-500", dashed: false },
  { label: "Build B", color: "#d4d4d8", text: "text-zinc-300", dashed: true },
];

const fromPreset = (name: string, ratios: Ratios): Build => ({
  slots: [...(PRESETS.find((p) => p.name === name)?.items ?? [])],
  buyAt: [...DEFAULT_BUY_AT],
  ratios,
});

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

// Legend text: the preset a build matches, or "Custom".
const presetName = (b: Build) => PRESETS.find((p) => p.items.join() === b.slots.join())?.name ?? "Custom";

const STAT_ROWS: [string, (r: CalcResult) => string][] = [
  ["Spins", (r) => String(r.spins)],
  ["Damage per spin", (r) => fmt(r.perSpin)],
  ["Total AD", (r) => fmt(r.totalAD)],
  ["Health", (r) => fmt(r.totalHP)],
  ["Bonus health", (r) => fmt(r.bonusHP)],
  ["Armor", (r) => fmt(r.armor)],
  ["Magic resist", (r) => fmt(r.mr)],
  ["Effective health (physical)", (r) => fmt(r.effectiveHP)],
  ["Bonus attack speed", (r) => `${fmt(r.bonusAS)}%`],
  ["Crit chance", (r) => `${fmt(r.crit * 100)}%`],
  ["Ability haste", (r) => fmt(r.haste)],
  ["Gold", (r) => fmt(r.cost)],
];

// Stat tracker under each build's item picker.
const FULL_STATS: [string, (r: CalcResult) => string][] = [
  ["Total AD", (r) => fmt(r.totalAD)],
  ["Health", (r) => fmt(r.totalHP)],
  ["Armor", (r) => fmt(r.armor)],
  ["Magic resist", (r) => fmt(r.mr)],
  ["Bonus attack speed", (r) => `${fmt(r.bonusAS)}%`],
  ["Crit chance", (r) => `${fmt(r.crit * 100)}%`],
  ["Ability haste", (r) => fmt(r.haste)],
  ["Armor pen", (r) => `${fmt(r.armorPen * 100)}%`],
  ["Lethality", (r) => fmt(r.lethality)],
  ["E spins", (r) => String(r.spins)],
  ["Effective health", (r) => fmt(r.effectiveHP)],
  ["Gold", (r) => fmt(r.cost)],
];

const fmt1 = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const pct = (n: number, digits = 0) => `${(n * 100).toFixed(digits)}%`;

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
        active
          ? "bg-blue-500/10 text-blue-400 border-blue-500/40"
          : "bg-white/5 text-zinc-400 border-white/5 hover:border-blue-500/30 hover:text-blue-400"
      }`}
    >
      {children}
    </button>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex items-center gap-3 text-sm text-zinc-400 cursor-pointer">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 flex-shrink-0 rounded-full transition-colors ${checked ? "bg-blue-500" : "bg-zinc-700"}`}
      >
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${checked ? "left-[18px]" : "left-0.5"}`} />
      </button>
      {label}
    </label>
  );
}

// Practice Tool dummy settings: input text plus allowed range.
const DUMMY_FIELDS = [
  { key: "hp", label: "Health", min: 1, max: 100000 },
  { key: "armor", label: "Armor", min: 0, max: 1000 },
  { key: "mr", label: "Magic resist", min: 0, max: 1000 },
] as const;
type DummyKey = (typeof DUMMY_FIELDS)[number]["key"];

const parseField = (text: string, min: number, max: number) => {
  const n = Number(text);
  return text.trim() !== "" && Number.isFinite(n) && n >= min && n <= max ? n : null;
};

// Spin number that brings the dummy to 0, or null if one E doesn't kill it.
const killSpin = (hits: number[], hp: number) => {
  let total = 0;
  for (let i = 0; i < hits.length; i++) {
    total += hits[i];
    if (total >= hp) return i + 1;
  }
  return null;
};

const Label = ({ children }: { children: React.ReactNode }) => (
  <span className="text-xs font-bold tracking-widest uppercase text-zinc-500 block mb-3">{children}</span>
);

function BuildEditor({
  index,
  build,
  timeline,
  onChange,
}: {
  index: number;
  build: Build;
  timeline: boolean;
  onChange: (b: Build) => void;
}) {
  const style = BUILD_STYLE[index];
  const setSlot = (i: number, v: Slot) => {
    const slots = [...build.slots];
    slots[i] = v;
    onChange({ ...build, slots });
  };
  const setBuyAt = (i: number, lv: number) => {
    const buyAt = [...build.buyAt];
    buyAt[i] = lv;
    onChange({ ...build, buyAt });
  };
  const hasBoots = (except: number) => build.slots.some((s, i) => i !== except && s && ITEMS[s].boots);
  // Level 20 with every chosen item, whatever level it's bought at.
  const full = calcE({
    level: 20,
    items: build.slots.filter((s): s is ItemId => !!s),
    ratios: build.ratios,
    armor: 0,
    closest: false,
  });

  return (
    <div className="bg-[#131313] border border-white/5 rounded-xl p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h3 className={`text-lg font-bold flex items-center gap-3 ${style.text}`}>
          <svg width="28" height="8" aria-hidden="true">
            <line x1="0" y1="4" x2="28" y2="4" stroke={style.color} strokeWidth="3" strokeDasharray={style.dashed ? "6 4" : undefined} />
          </svg>
          {style.label}
        </h3>
        <div className="flex gap-1" role="group" aria-label={`${style.label} E ratios`}>
          <Pill active={build.ratios === "current"} onClick={() => onChange({ ...build, ratios: "current" })}>Current E</Pill>
          <Pill active={build.ratios === "new"} onClick={() => onChange({ ...build, ratios: "new" })}>New E</Pill>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        {PRESETS.map((p) => (
          <Pill
            key={p.name}
            active={p.items.join() === build.slots.join()}
            onClick={() => onChange({ ...build, slots: [...p.items] })}
          >
            {p.name}
          </Pill>
        ))}
      </div>

      {timeline && (
        <div className="flex items-center gap-3 mb-2 text-[11px] font-bold tracking-widest uppercase text-zinc-600">
          <span className="w-5" />
          <span className="flex-1">Item</span>
          <span className="w-[4.5rem] text-center">Level</span>
        </div>
      )}
      <ol className="space-y-2">
        {build.slots.map((slot, i) => (
          <li key={i} className="flex items-center gap-3">
            <span className="w-5 text-xs font-bold text-zinc-600 text-right">{i + 1}</span>
            <select
              aria-label={`${style.label} item ${i + 1}`}
              value={slot}
              onChange={(e) => setSlot(i, e.target.value as Slot)}
              className="flex-1 min-w-0 bg-black border border-white/10 hover:border-blue-500/30 focus:border-blue-500/60 focus:outline-none rounded-md px-3 py-2 text-sm text-zinc-200 transition-colors"
            >
              <option value="">Empty</option>
              {ITEM_LIST.map((it) => (
                <option
                  key={it.id}
                  value={it.id}
                  disabled={
                    (it.id !== slot && build.slots.includes(it.id)) ||
                    (!!it.boots && hasBoots(i)) ||
                    (!!it.group && build.slots.some((s, j) => j !== i && s && ITEMS[s].group === it.group))
                  }
                >
                  {it.name}
                </option>
              ))}
            </select>
            {timeline && (
              <select
                aria-label={`${style.label} item ${i + 1} bought at level`}
                value={build.buyAt[i]}
                onChange={(e) => setBuyAt(i, Number(e.target.value))}
                disabled={!slot}
                className="w-[4.5rem] bg-black border border-white/10 hover:border-blue-500/30 focus:border-blue-500/60 focus:outline-none rounded-md px-2 py-2 text-sm text-zinc-200 tabular-nums transition-colors disabled:opacity-40"
              >
                {LEVELS.map((lv) => (
                  <option key={lv} value={lv}>
                    Lv {lv}
                  </option>
                ))}
              </select>
            )}
          </li>
        ))}
      </ol>

      <div className="mt-5 pt-5 border-t border-white/5">
        <Label>Level 20 · all items</Label>
        <dl className="grid grid-cols-3 gap-x-4 gap-y-3">
          {FULL_STATS.map(([label, f]) => (
            <div key={label}>
              <dt className="text-[11px] text-zinc-500">{label}</dt>
              <dd className="text-sm font-semibold text-zinc-200 tabular-nums">{f(full)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

export function GarenSection() {
  const [builds, setBuilds] = useState<Build[]>([fromPreset("HP + spins", "new"), fromPreset("Meta crit", "current")]);
  const [level, setLevel] = useState(18);
  const [target, setTarget] = useState("bruiser");
  const [timeline, setTimeline] = useState(true);
  const [closest, setClosest] = useState(true);
  const [dummyText, setDummyText] = useState<Record<DummyKey, string>>({ hp: "1000", armor: "0", mr: "0" });
  const [dummy, setDummy] = useState<Record<DummyKey, number>>({ hp: 1000, armor: 0, mr: 0 });

  const setDummyField = (key: DummyKey, text: string, min: number, max: number) => {
    setDummyText((d) => ({ ...d, [key]: text }));
    const n = parseField(text, min, max);
    if (n !== null) setDummy((d) => ({ ...d, [key]: n }));
  };

  const [lordPct, setLordPct] = useState(TARGETS.find((t) => t.id === "bruiser")!.lord * 100);
  const pickTarget = (id: string) => {
    setTarget(id);
    setLordPct(Math.round(TARGETS.find((t) => t.id === id)!.lord * 100));
  };

  const isDummy = target === "dummy";
  const presetArmor = TARGETS.find((t) => t.id === target)!.armor;
  const dummyArmor = dummy.armor;
  const armorAt = useCallback(
    (lv: number) => (isDummy ? dummyArmor : presetArmor(lv)),
    [isDummy, dummyArmor, presetArmor],
  );

  const results = useMemo(
    () =>
      builds.map((b) => {
        return LEVELS.map((lv) =>
          calcE({
            level: lv,
            items: b.slots.filter((s, i): s is ItemId => !!s && (!timeline || b.buyAt[i] <= lv)),
            ratios: b.ratios,
            armor: armorAt(lv),
            closest,
            lordBonus: lordPct / 100,
          }),
        );
      }),
    [builds, timeline, closest, armorAt, lordPct],
  );

  const now = results.map((r) => r[level - 1]);
  const diff = now[1].damage > 0 ? (now[0].damage / now[1].damage - 1) * 100 : 0;
  const breakdowns = builds.map((b) =>
    eBreakdown(level, b.slots.filter((s, i): s is ItemId => !!s && (!timeline || b.buyAt[i] <= level))),
  );
  const dummyNote = (r: CalcResult) => {
    const k = killSpin(r.hits, dummy.hp);
    return k ? `Kills on spin ${k} of ${r.spins}` : `${fmt((r.damage / dummy.hp) * 100)}% of dummy health`;
  };
  const ownedAt = (b: Build) => b.slots.filter((s, i) => s && (!timeline || b.buyAt[i] <= level)).length;

  return (
    <div id="GarenSection" className="flex flex-col items-center bg-black py-16 md:py-24 px-6 md:px-16">
      <div className="w-full max-w-4xl">
        <motion.header
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="mb-12"
        >
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">Garen Lab</h1>
          <p className="text-zinc-400 text-lg max-w-2xl leading-relaxed">
            Games got me into programming, so here&apos;s a small tool from that side of things. Riot is testing
            Garen&apos;s E with a lower AD ratio and a new bonus health ratio. Pick two builds and compare a full spin.
          </p>
        </motion.header>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="space-y-6"
        >
          <div className="bg-[#131313] border border-white/5 rounded-xl p-5 sm:p-8 grid sm:grid-cols-2 gap-6">
            <div>
              <Label>Target</Label>
              <div className="flex flex-wrap gap-2">
                {TARGETS.map((t) => (
                  <Pill key={t.id} active={target === t.id} onClick={() => pickTarget(t.id)}>
                    {t.label}
                  </Pill>
                ))}
              </div>
              {isDummy && (
                <div className="mt-5">
                  <div className="grid grid-cols-3 gap-3">
                    {DUMMY_FIELDS.map((f) => {
                      const bad = parseField(dummyText[f.key], f.min, f.max) === null;
                      return (
                        <label key={f.key} className="block">
                          <span className="block text-xs text-zinc-500 mb-1.5">{f.label}</span>
                          <input
                            type="number"
                            inputMode="numeric"
                            min={f.min}
                            max={f.max}
                            step={1}
                            value={dummyText[f.key]}
                            onChange={(e) => setDummyField(f.key, e.target.value, f.min, f.max)}
                            aria-label={f.label}
                            aria-invalid={bad}
                            aria-describedby={bad ? `dummy-${f.key}-err` : undefined}
                            className={`w-full bg-black border rounded-md px-3 py-2 text-base sm:text-sm text-zinc-200 tabular-nums focus:outline-none transition-colors ${
                              bad ? "border-red-500/60" : "border-white/10 hover:border-blue-500/30 focus:border-blue-500/60"
                            }`}
                          />
                          {bad && (
                            <span id={`dummy-${f.key}-err`} className="block text-xs text-red-400 mt-1">
                              {f.min}–{f.max.toLocaleString("en-US")}
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                  <p className="text-xs text-zinc-500 mt-3">
                    Practice Tool default is 1,000 health, 0 armor and 0 magic resist. E is physical damage, so magic
                    resist doesn&apos;t change it.
                  </p>
                </div>
              )}
            </div>
            <div className="space-y-3">
              <Label>Options</Label>
              <Toggle checked={timeline} onChange={setTimeline} label="Buy items at set levels" />
              <Toggle checked={closest} onChange={setClosest} label="Closest target (+25%)" />
              <div className="pt-2">
                <div className="flex items-center justify-between text-sm text-zinc-400 mb-1">
                  <label htmlFor="lord-bonus">Lord Dominik&apos;s bonus damage</label>
                  <span className="tabular-nums text-zinc-200">{lordPct}%</span>
                </div>
                <input
                  id="lord-bonus"
                  type="range"
                  min={0}
                  max={15}
                  step={1}
                  value={lordPct}
                  onChange={(e) => setLordPct(Number(e.target.value))}
                  className="w-full accent-blue-500"
                />
                <p className="text-xs text-zinc-500 mt-1">
                  0–15% based on the target&apos;s bonus health. Riot doesn&apos;t publish the formula, so each target
                  starts at an estimate. Only affects builds with Lord Dominik&apos;s.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#131313] border border-white/5 rounded-xl p-5 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
              <div>
                <Label>Full E spin · level {level}</Label>
                <div className="flex items-baseline gap-6">
                  {now.map((r, i) => (
                    <div key={i}>
                      <span className={`text-3xl sm:text-4xl font-bold tabular-nums ${BUILD_STYLE[i].text}`}>{fmt(r.damage)}</span>
                      <span className="block text-xs text-zinc-500 mt-1">{BUILD_STYLE[i].label}</span>
                      {isDummy && (
                        <span className="block text-xs text-zinc-400 mt-1">
                          {dummyNote(r)}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <span
                className={`self-start sm:self-auto px-3 py-1 rounded-md text-xs font-medium border ${
                  diff >= 0 ? "bg-blue-500/10 text-blue-400 border-blue-500/30" : "bg-white/5 text-zinc-400 border-white/10"
                }`}
              >
                A is {Math.abs(diff).toFixed(0)}% {diff >= 0 ? "ahead" : "behind"}
              </span>
            </div>

            <GarenChart
              level={level}
              onLevel={setLevel}
              series={results.map((r, i) => ({
                label: BUILD_STYLE[i].label,
                values: r.map((x) => x.damage),
                detail: `${presetName(builds[i])} · ${builds[i].ratios === "new" ? "New E" : "Current E"}`,
                color: BUILD_STYLE[i].color,
                dashed: BUILD_STYLE[i].dashed,
              }))}
            />

            <div className="flex items-center gap-4 mt-4">
              <span className="text-xs font-bold tracking-widest uppercase text-zinc-500 w-16">Lv {level}</span>
              <input
                type="range"
                min={1}
                max={20}
                step={1}
                value={level}
                onChange={(e) => setLevel(Number(e.target.value))}
                aria-label="Champion level"
                className="flex-1 accent-blue-500"
              />
            </div>
            <p className="text-xs text-zinc-500 mt-2">
              E rank {eRank(level)} · items owned: A {ownedAt(builds[0])}, B {ownedAt(builds[1])} · target armor{" "}
              {fmt(armorAt(level))}
              {isDummy && ` · magic resist ${fmt(dummy.mr)} · health ${fmt(dummy.hp)}`}
            </p>
          </div>

          <div className="bg-[#131313] border border-white/5 rounded-xl p-5 sm:p-8">
            <Label>What each item adds to one E spin · level {level}</Label>
            <p className="text-sm text-zinc-400 mb-6">
              E rank {breakdowns[0].rank}. Current E: {pct(breakdowns[0].ratios.current)} AD. New E:{" "}
              {pct(breakdowns[0].ratios.next)} AD + {pct(breakdowns[0].ratios.hp, 1)} bonus health.
            </p>
            <div className="grid md:grid-cols-2 gap-8">
              {breakdowns.map((bd, i) => (
                <div key={i} className="overflow-x-auto">
                  <h3 className={`text-sm font-bold mb-2 ${BUILD_STYLE[i].text}`}>
                    {BUILD_STYLE[i].label} <span className="font-normal text-zinc-500">· {presetName(builds[i])}</span>
                  </h3>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-zinc-500">
                        <th className="font-medium py-2 pr-3">Source</th>
                        <th className="font-medium py-2 pr-3 text-right">Current E</th>
                        <th className="font-medium py-2 pr-3 text-right">New E</th>
                        <th className="font-medium py-2 text-right">Change</th>
                      </tr>
                    </thead>
                    <tbody className="tabular-nums">
                      {bd.rows.map((row) => {
                        const d = row.next - row.current;
                        return (
                          <tr key={row.label} className="border-t border-white/5">
                            <td className="py-2 pr-3">
                              <span className="block text-zinc-300">{row.label}</span>
                              {(row.ad > 0 || row.hp > 0) && (
                                <span className="block text-[11px] text-zinc-500">
                                  {[row.ad > 0 && `${fmt(row.ad)} AD`, row.hp > 0 && `${fmt(row.hp)} health`].filter(Boolean).join(" · ")}
                                </span>
                              )}
                            </td>
                            <td className="py-2 pr-3 text-right text-zinc-400">{fmt1(row.current)}</td>
                            <td className="py-2 pr-3 text-right text-zinc-200">{fmt1(row.next)}</td>
                            <td className={`py-2 text-right ${d > 0.05 ? "text-emerald-400" : d < -0.05 ? "text-red-400" : "text-zinc-500"}`}>
                              {d > 0.05 ? "+" : ""}
                              {fmt1(d)}
                            </td>
                          </tr>
                        );
                      })}
                      <tr className="border-t border-white/15 font-semibold">
                        <td className="py-2 pr-3 text-zinc-200">Per spin</td>
                        <td className="py-2 pr-3 text-right text-zinc-300">{fmt1(bd.current)}</td>
                        <td className="py-2 pr-3 text-right text-zinc-100">{fmt1(bd.next)}</td>
                        <td className={`py-2 text-right ${bd.next >= bd.current ? "text-emerald-400" : "text-red-400"}`}>
                          {bd.next >= bd.current ? "+" : ""}
                          {fmt1(bd.next - bd.current)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
            <p className="text-xs text-zinc-500 mt-4">
              Raw damage per spin from the items owned at this level, before crit, armor and the closest-target bonus. Items
              that add attack speed also add spins, which isn&apos;t shown here.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {builds.map((b, i) => (
              <BuildEditor key={i} index={i} build={b} timeline={timeline} onChange={(nb) => setBuilds((bs) => bs.map((x, j) => (j === i ? nb : x)))} />
            ))}
          </div>

          <div className="bg-[#131313] border border-white/5 rounded-xl p-5 sm:p-8 overflow-x-auto">
            <Label>At level {level}</Label>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-zinc-500">
                  <th className="font-medium py-2 pr-4">Stat</th>
                  {BUILD_STYLE.map((s) => (
                    <th key={s.label} className={`font-medium py-2 pr-4 text-right ${s.text}`}>{s.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="text-zinc-300 tabular-nums">
                {STAT_ROWS.map(([label, f]) => (
                  <tr key={label} className="border-t border-white/5">
                    <td className="py-2 pr-4 text-zinc-400">{label}</td>
                    {now.map((r, i) => (
                      <td key={i} className="py-2 pr-4 text-right">{f(r)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-zinc-600 leading-relaxed">
            Damage is E only, before runes. Item passives that don&apos;t add raw stats (Shojin&apos;s damage stacks, Titanic, Stormrazor&apos;s bolt, Bloodmail&apos;s low-health bonus) aren&apos;t counted (Lord Dominik&apos;s bonus is set by hand above and assumed to apply to E), nor is Garen&apos;s W armor and magic resist. Levels 19–20 need the top lane role quest; their stats continue the normal level growth. New ratios come from a PBE leak (38–46% AD plus 2.5% bonus health per spin) and
            may change before release; ranks 2–4 are interpolated. Spins: 7 plus one per 25% bonus attack speed. Crit is
            averaged. Target armor and the default buy levels are estimates. Stats from the League of Legends Wiki.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
