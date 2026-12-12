// Garen E (Judgment) damage model used by the Garen Lab section.
// Base stats and current E values: LoL Wiki. New ratios: PBE leak (Dec 2026),
// which may change before release. Item stats: LoL Wiki item pages.

export type ItemId =
  | "zerks" | "stride" | "pd" | "reminder" | "ie" | "youmuu"
  | "sterak" | "cleaver" | "bloodmail" | "dmp" | "hexplate" | "trinity" | "heartsteel";

export type Item = {
  id: ItemId;
  name: string;
  short: string;
  cost: number;
  ad: number;
  as: number; // bonus attack speed, %
  hp: number;
  crit: number; // 0-1
  armorPen: number; // 0-1
  lethality: number;
  shred: number; // max armor reduction, 0-1
  boots?: boolean;
};

export const ITEMS: Record<ItemId, Item> = {
  zerks: { id: "zerks", name: "Berserker's Greaves", short: "Zerks", cost: 1100, ad: 0, as: 30, hp: 0, crit: 0, armorPen: 0, lethality: 0, shred: 0, boots: true },
  stride: { id: "stride", name: "Stridebreaker", short: "Stride", cost: 3300, ad: 40, as: 25, hp: 450, crit: 0, armorPen: 0, lethality: 0, shred: 0 },
  pd: { id: "pd", name: "Phantom Dancer", short: "PD", cost: 2650, ad: 0, as: 65, hp: 0, crit: 0.25, armorPen: 0, lethality: 0, shred: 0 },
  reminder: { id: "reminder", name: "Mortal Reminder", short: "Reminder", cost: 3000, ad: 35, as: 0, hp: 0, crit: 0.25, armorPen: 0.3, lethality: 0, shred: 0 },
  ie: { id: "ie", name: "Infinity Edge", short: "IE", cost: 3500, ad: 75, as: 0, hp: 0, crit: 0.25, armorPen: 0, lethality: 0, shred: 0 },
  youmuu: { id: "youmuu", name: "Youmuu's Ghostblade", short: "Youmuu's", cost: 2800, ad: 55, as: 0, hp: 0, crit: 0, armorPen: 0, lethality: 18, shred: 0 },
  sterak: { id: "sterak", name: "Sterak's Gage", short: "Sterak's", cost: 3200, ad: 0, as: 0, hp: 400, crit: 0, armorPen: 0, lethality: 0, shred: 0 },
  cleaver: { id: "cleaver", name: "Black Cleaver", short: "Cleaver", cost: 3000, ad: 45, as: 0, hp: 400, crit: 0, armorPen: 0, lethality: 0, shred: 0.3 },
  bloodmail: { id: "bloodmail", name: "Overlord's Bloodmail", short: "Bloodmail", cost: 3300, ad: 40, as: 0, hp: 550, crit: 0, armorPen: 0, lethality: 0, shred: 0 },
  dmp: { id: "dmp", name: "Dead Man's Plate", short: "DMP", cost: 2900, ad: 0, as: 0, hp: 350, crit: 0, armorPen: 0, lethality: 0, shred: 0 },
  hexplate: { id: "hexplate", name: "Experimental Hexplate", short: "Hexplate", cost: 3000, ad: 40, as: 20, hp: 450, crit: 0, armorPen: 0, lethality: 0, shred: 0 },
  trinity: { id: "trinity", name: "Trinity Force", short: "Trinity", cost: 3333, ad: 36, as: 30, hp: 333, crit: 0, armorPen: 0, lethality: 0, shred: 0 },
  heartsteel: { id: "heartsteel", name: "Heartsteel", short: "Heartsteel", cost: 3000, ad: 0, as: 0, hp: 900, crit: 0, armorPen: 0, lethality: 0, shred: 0 },
};

export const ITEM_LIST = Object.values(ITEMS);

export type Preset = { name: string; items: ItemId[] };

export const PRESETS: Preset[] = [
  { name: "Meta crit", items: ["stride", "zerks", "pd", "reminder", "dmp", "youmuu"] },
  { name: "HP + spins", items: ["stride", "zerks", "pd", "bloodmail", "cleaver", "hexplate"] },
  { name: "Sterak's bruiser", items: ["stride", "zerks", "pd", "sterak", "cleaver", "bloodmail"] },
  { name: "Full HP", items: ["stride", "zerks", "sterak", "cleaver", "bloodmail", "dmp"] },
];

export type Target = { id: string; label: string; armor: (level: number) => number };

const growth = (level: number) => (level - 1) * (0.7025 + 0.0175 * (level - 1));

export const TARGETS: Target[] = [
  { id: "dummy", label: "Dummy", armor: () => 0 },
  { id: "squishy", label: "Squishy", armor: (n) => 28 + 4.5 * growth(n) + (n >= 17 ? 40 : 0) },
  { id: "bruiser", label: "Bruiser", armor: (n) => 36 + 4.7 * growth(n) + (n >= 19 ? 70 : n >= 15 ? 50 : 0) },
  { id: "tank", label: "Tank", armor: (n) => 36 + 4.7 * growth(n) + (n >= 19 ? 210 : n >= 17 ? 170 : n >= 15 ? 130 : n >= 12 ? 90 : 45) },
];

// E max skill order (E, Q, W, E, E, R, E, Q, E): E ranks at levels 1, 4, 5, 7, 9.
export const eRank = (level: number) => (level >= 9 ? 5 : level >= 7 ? 4 : level >= 5 ? 3 : level >= 4 ? 2 : 1);

const E_BASE = [4, 7, 10, 13, 16];
const E_AD_CURRENT = [0.4, 0.43, 0.46, 0.49, 0.52];
const E_AD_NEW = [0.38, 0.4, 0.42, 0.44, 0.46]; // ranks 2-4 interpolated from the 38-46% leak
const E_HP_NEW = 0.025;

// Estimated items completed by level (boots counted as an item).
export const timelineItems = (level: number) =>
  level >= 19 ? 6 : level >= 17 ? 5 : level >= 15 ? 4 : level >= 12 ? 3 : level >= 9 ? 1 : 0;

export type CalcOptions = {
  level: number;
  items: ItemId[];
  ratios: "current" | "new";
  armor: number;
  closest: boolean;
  overdrive: boolean; // Hexplate's +50% attack speed after casting R
};

export type CalcResult = {
  damage: number;
  spins: number;
  perSpin: number;
  totalAD: number;
  bonusHP: number;
  bonusAS: number;
  crit: number;
  cost: number;
};

export function calcE({ level, items, ratios, armor, closest, overdrive }: CalcOptions): CalcResult {
  const g = growth(level);
  const baseAD = 69 + 4.5 * g;
  const list = items.map((id) => ITEMS[id]);
  const sum = (k: "ad" | "as" | "hp" | "crit" | "armorPen" | "lethality" | "cost") =>
    list.reduce((t, it) => t + it[k], 0);

  let bonusAD = sum("ad");
  const bonusHP = sum("hp");
  let bonusAS = 3.65 * g + sum("as");
  if (overdrive && items.includes("hexplate")) bonusAS += 50;
  const crit = Math.min(1, sum("crit"));
  const pen = Math.min(1, sum("armorPen"));
  const lethality = sum("lethality");
  const shred = Math.max(0, ...list.map((it) => it.shred));

  if (items.includes("sterak")) bonusAD += 0.5 * baseAD;
  if (items.includes("bloodmail")) bonusAD += 0.025 * bonusHP;

  const totalAD = baseAD + bonusAD;
  const spins = 7 + Math.floor(bonusAS / 25);
  const r = eRank(level) - 1;
  const critMult = 1 + crit * (items.includes("ie") ? 0.39 : 0.3);

  const raw = ratios === "new"
    ? E_BASE[r] + E_AD_NEW[r] * totalAD + E_HP_NEW * bonusHP
    : E_BASE[r] + E_AD_CURRENT[r] * totalAD;
  const perSpin = raw * critMult * (closest ? 1.25 : 1);

  let damage = 0;
  for (let k = 1; k <= spins; k++) {
    let a = armor * (1 - (Math.min(5, k - 1) / 5) * shred); // Cleaver stacks from earlier hits
    if (k >= 7) a *= 0.75; // E shreds 25% after 6 hits
    a = Math.max(0, a * (1 - pen) - lethality);
    damage += (perSpin * 100) / (100 + a);
  }

  return { damage, spins, perSpin, totalAD, bonusHP, bonusAS, crit, cost: sum("cost") };
}
