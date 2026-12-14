// Garen E (Judgment) damage model used by the Garen Lab section.
// Base stats (HP 690 +98, armor 38 +4.2, MR 32 +1.55, AD 69 +4.5) and current E values: LoL Wiki. New ratios: PBE leak (Dec 2026),
// which may change before release. Item stats: LoL Wiki item pages.

export type ItemId =
  | "zerks" | "steelcaps" | "mercs"
  | "stride" | "storm" | "pd" | "shieldbow" | "reminder" | "lord" | "serylda" | "ie" | "youmuu" | "edge" | "profane" | "eclipse"
  | "sterak" | "cleaver" | "bloodmail" | "titanic" | "shojin" | "sundered" | "hexplate" | "trinity"
  | "dmp" | "thornmail" | "nature" | "heartsteel";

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
  armor?: number;
  mr?: number;
  haste?: number;
  boots?: boolean;
  group?: string; // items sharing a group can't be built together (e.g. Last Whisper items)
};

const item = (it: Partial<Item> & Pick<Item, "id" | "name" | "short" | "cost">): Item => ({
  ad: 0, as: 0, hp: 0, crit: 0, armorPen: 0, lethality: 0, shred: 0, armor: 0, mr: 0, haste: 0, ...it,
});

export const ITEMS: Record<ItemId, Item> = {
  zerks: item({ id: "zerks", name: "Berserker's Greaves", short: "Zerks", cost: 1100, as: 30, boots: true }),
  steelcaps: item({ id: "steelcaps", name: "Plated Steelcaps", short: "Steelcaps", cost: 1200, armor: 25, boots: true }),
  mercs: item({ id: "mercs", name: "Mercury's Treads", short: "Mercs", cost: 1250, mr: 20, boots: true }),
  stride: item({ id: "stride", name: "Stridebreaker", short: "Stride", cost: 3300, ad: 40, as: 25, hp: 450 }),
  storm: item({ id: "storm", name: "Stormrazor", short: "Storm", cost: 3200, ad: 50, as: 25, crit: 0.25 }),
  pd: item({ id: "pd", name: "Phantom Dancer", short: "PD", cost: 2650, as: 65, crit: 0.25 }),
  shieldbow: item({ id: "shieldbow", name: "Immortal Shieldbow", short: "Shieldbow", cost: 3000, ad: 55, crit: 0.25, group: "lifeline" }),
  reminder: item({ id: "reminder", name: "Mortal Reminder", short: "Reminder", cost: 3000, ad: 35, crit: 0.25, armorPen: 0.3, group: "whisper" }),
  lord: item({ id: "lord", name: "Lord Dominik's Regards", short: "LDR", cost: 3300, ad: 35, crit: 0.25, armorPen: 0.35, group: "whisper" }),
  serylda: item({ id: "serylda", name: "Serylda's Grudge", short: "Serylda's", cost: 3000, ad: 45, armorPen: 0.35, haste: 15, group: "whisper" }),
  ie: item({ id: "ie", name: "Infinity Edge", short: "IE", cost: 3500, ad: 75, crit: 0.25 }),
  youmuu: item({ id: "youmuu", name: "Youmuu's Ghostblade", short: "Youmuu's", cost: 2800, ad: 55, lethality: 18 }),
  edge: item({ id: "edge", name: "Edge of Night", short: "Edge", cost: 3000, ad: 50, lethality: 15, hp: 250 }),
  profane: item({ id: "profane", name: "Profane Hydra", short: "Profane", cost: 2850, ad: 55, lethality: 18, haste: 10, group: "hydra" }),
  eclipse: item({ id: "eclipse", name: "Eclipse", short: "Eclipse", cost: 2900, ad: 60, haste: 15 }),
  sterak: item({ id: "sterak", name: "Sterak's Gage", short: "Sterak's", cost: 3200, hp: 400, group: "lifeline" }), // Lifeline: can't pair with Shieldbow
  cleaver: item({ id: "cleaver", name: "Black Cleaver", short: "Cleaver", cost: 3000, ad: 45, hp: 400, haste: 20, shred: 0.3 }),
  bloodmail: item({ id: "bloodmail", name: "Overlord's Bloodmail", short: "Bloodmail", cost: 3300, ad: 40, hp: 550 }),
  titanic: item({ id: "titanic", name: "Titanic Hydra", short: "Titanic", cost: 3300, ad: 40, hp: 600, group: "hydra" }),
  shojin: item({ id: "shojin", name: "Spear of Shojin", short: "Shojin", cost: 3100, ad: 45, hp: 450, haste: 25 }), // haste from Dragonforce (basic abilities)
  sundered: item({ id: "sundered", name: "Sundered Sky", short: "Sundered", cost: 3100, ad: 40, hp: 400, haste: 10 }),
  hexplate: item({ id: "hexplate", name: "Experimental Hexplate", short: "Hexplate", cost: 3000, ad: 40, as: 20, hp: 450 }),
  trinity: item({ id: "trinity", name: "Trinity Force", short: "Trinity", cost: 3333, ad: 36, as: 30, hp: 333, haste: 15 }),
  dmp: item({ id: "dmp", name: "Dead Man's Plate", short: "DMP", cost: 2900, hp: 350, armor: 55 }),
  thornmail: item({ id: "thornmail", name: "Thornmail", short: "Thornmail", cost: 2450, hp: 150, armor: 75 }),
  nature: item({ id: "nature", name: "Force of Nature", short: "FoN", cost: 2800, hp: 400, mr: 55 }),
  heartsteel: item({ id: "heartsteel", name: "Heartsteel", short: "Heartsteel", cost: 3000, hp: 900 }),
};

export const ITEM_LIST = Object.values(ITEMS);

// Groupings for the item picker.
export const ITEM_ROLES: { role: string; items: ItemId[] }[] = [
  { role: "Boots", items: ["zerks", "steelcaps", "mercs"] },
  { role: "Crit", items: ["storm", "pd", "shieldbow", "reminder", "lord", "ie"] },
  { role: "Fighter", items: ["stride", "sterak", "cleaver", "bloodmail", "titanic", "shojin", "sundered", "hexplate", "trinity"] },
  { role: "Lethality", items: ["youmuu", "edge", "profane", "eclipse", "serylda"] },
  { role: "Tank", items: ["dmp", "thornmail", "nature", "heartsteel"] },
];

const GROUP_NAMES: Record<string, string> = { whisper: "Last Whisper", hydra: "Hydra", lifeline: "Lifeline" };

// Why an item can't go in this slot, or null if it can.
export function blockReason(id: ItemId, slots: (ItemId | "")[], slot: number): string | null {
  const it = ITEMS[id];
  const others = slots.filter((s, i): s is ItemId => i !== slot && !!s);
  if (others.includes(id)) return "Already in this build";
  if (it.boots) {
    const b = others.find((s) => ITEMS[s].boots);
    if (b) return `Only one pair of boots (has ${ITEMS[b].short})`;
  }
  if (it.group) {
    const g = others.find((s) => ITEMS[s].group === it.group);
    if (g) return `Can't pair with ${ITEMS[g].short} (both ${GROUP_NAMES[it.group] ?? it.group})`;
  }
  return null;
}

// Short stat line for the picker, e.g. "40 AD · 25% AS · 450 HP".
export function statLine(it: Item) {
  const parts: string[] = [];
  if (it.ad) parts.push(`${it.ad} AD`);
  if (it.as) parts.push(`${it.as}% AS`);
  if (it.crit) parts.push(`${it.crit * 100}% crit`);
  if (it.hp) parts.push(`${it.hp} HP`);
  if (it.armor) parts.push(`${it.armor} armor`);
  if (it.mr) parts.push(`${it.mr} MR`);
  if (it.armorPen) parts.push(`${it.armorPen * 100}% pen`);
  if (it.lethality) parts.push(`${it.lethality} leth`);
  if (it.haste) parts.push(`${it.haste} AH`);
  return parts.join(" · ");
}

export type Preset = { name: string; items: ItemId[]; desc: string };

export const PRESETS: Preset[] = [
  { name: "Meta crit", items: ["stride", "zerks", "pd", "reminder", "dmp", "youmuu"], desc: "Common crit path: attack speed for extra spins, Reminder for armor pen." },
  { name: "Shieldbow crit", items: ["stride", "zerks", "pd", "reminder", "dmp", "shieldbow"], desc: "Meta crit with Shieldbow instead of Youmuu's for a safety shield." },
  { name: "HP + spins", items: ["stride", "zerks", "pd", "bloodmail", "cleaver", "hexplate"], desc: "Stacks bonus health and attack speed to make the most of the new health ratio." },
  { name: "Sterak's bruiser", items: ["stride", "zerks", "pd", "sterak", "cleaver", "bloodmail"], desc: "Sterak's turns base AD into bonus AD, with health items around it." },
  { name: "Full HP", items: ["stride", "zerks", "sterak", "cleaver", "bloodmail", "dmp"], desc: "No crit: every slot after boots gives health." },
  { name: "Youmuu's", items: ["stride", "zerks", "pd", "youmuu", "cleaver", "sterak"], desc: "Youmuu's lethality in a fighter build." },
  { name: "Stormrazor crit", items: ["storm", "zerks", "pd", "lord", "ie", "youmuu"], desc: "Four crit items: Stormrazor, PD, Lord Dominik's and Infinity Edge." },
  { name: "Lethality", items: ["stride", "zerks", "youmuu", "profane", "edge", "serylda"], desc: "Flat lethality and armor pen; strongest against low-armor targets." },
  { name: "Tanky", items: ["stride", "steelcaps", "sterak", "titanic", "thornmail", "nature"], desc: "Armor and magic resist first; damage comes second." },
];

// lord: estimated Lord Dominik's bonus vs this target (0-0.15). The wiki gives 0-15% based on the
// target's bonus health but no formula, so these are starting guesses the section lets you change.
export type Target = { id: string; label: string; armor: (level: number) => number; lord: number };

const growth = (level: number) => (level - 1) * (0.7025 + 0.0175 * (level - 1));

export const TARGETS: Target[] = [
  { id: "dummy", label: "Dummy", armor: () => 0, lord: 0 }, // Practice Tool default; the section lets you set it
  { id: "squishy", label: "Squishy", armor: (n) => 28 + 4.5 * growth(n) + (n >= 17 ? 40 : 0), lord: 0.02 },
  { id: "bruiser", label: "Bruiser", armor: (n) => 36 + 4.7 * growth(n) + (n >= 19 ? 70 : n >= 15 ? 50 : 0), lord: 0.08 },
  { id: "tank", label: "Tank", armor: (n) => 36 + 4.7 * growth(n) + (n >= 19 ? 210 : n >= 17 ? 170 : n >= 15 ? 130 : n >= 12 ? 90 : 45), lord: 0.15 },
];

// E max skill order (E, Q, W, E, E, R, E, Q, E): E ranks at levels 1, 4, 5, 7, 9.
export const eRank = (level: number) => (level >= 9 ? 5 : level >= 7 ? 4 : level >= 5 ? 3 : level >= 4 ? 2 : 1);

const E_BASE = [4, 7, 10, 13, 16];
const E_AD_CURRENT = [0.4, 0.43, 0.46, 0.49, 0.52];
const E_AD_NEW = [0.38, 0.4, 0.42, 0.44, 0.46]; // ranks 2-4 interpolated from the 38-46% leak
const E_HP_NEW = 0.025;

// What each source adds to one E spin under the current and the new ratios
// (raw damage, before crit, armor and the closest-target bonus).
export type BreakdownRow = { label: string; ad: number; hp: number; current: number; next: number };

export function eBreakdown(level: number, items: ItemId[]) {
  const g = growth(level);
  const baseAD = 69 + 4.5 * g;
  const r = eRank(level) - 1;
  const cur = E_AD_CURRENT[r];
  const nxt = E_AD_NEW[r];
  const list = items.map((id) => ITEMS[id]);
  const bonusHP = list.reduce((t, it) => t + it.hp, 0);
  const row = (label: string, ad: number, hp: number, base = 0): BreakdownRow => ({
    label, ad, hp, current: base + cur * ad, next: base + nxt * ad + E_HP_NEW * hp,
  });
  const rows = [row(`E base damage (rank ${r + 1})`, 0, 0, E_BASE[r]), row("Garen's base AD", baseAD, 0)];
  for (const it of list) {
    let ad = it.ad;
    if (it.id === "sterak") ad += 0.5 * baseAD; // Sterak's gives bonus AD equal to half of base AD
    if (it.id === "bloodmail") ad += 0.025 * bonusHP; // Bloodmail turns all bonus health into AD
    rows.push(row(it.name, ad, it.hp));
  }
  const total = (k: "current" | "next") => rows.reduce((t, x) => t + x[k], 0);
  return { rows, rank: r + 1, ratios: { current: cur, next: nxt, hp: E_HP_NEW }, current: total("current"), next: total("next") };
}

export type CalcOptions = {
  level: number;
  items: ItemId[];
  ratios: "current" | "new";
  armor: number;
  closest: boolean;
  lordBonus?: number; // Lord Dominik's increased damage, 0-0.15, if the build has it
};

export type CalcResult = {
  damage: number;
  spins: number;
  perSpin: number;
  hits: number[]; // damage of each spin after armor
  totalAD: number;
  totalHP: number;
  bonusHP: number;
  armor: number;
  mr: number;
  haste: number;
  effectiveHP: number; // vs physical damage
  bonusAS: number;
  crit: number;
  armorPen: number; // 0-1, best Last Whisper item
  lethality: number;
  cost: number;
};

export function calcE({ level, items, ratios, armor, closest, lordBonus = 0 }: CalcOptions): CalcResult {
  const g = growth(level);
  const baseAD = 69 + 4.5 * g;
  const list = items.map((id) => ITEMS[id]);
  const sum = (k: "ad" | "as" | "hp" | "crit" | "armorPen" | "lethality" | "cost" | "armor" | "mr" | "haste") =>
    list.reduce((t, it) => t + (it[k] ?? 0), 0);

  let bonusAD = sum("ad");
  const bonusHP = sum("hp");
  const bonusAS = 3.65 * g + sum("as");
  const crit = Math.min(1, sum("crit"));
  const pen = Math.max(0, ...list.map((it) => it.armorPen)); // Last Whisper items don't stack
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
  const lord = items.includes("lord") ? 1 + Math.min(0.15, Math.max(0, lordBonus)) : 1;
  const perSpin = raw * critMult * (closest ? 1.25 : 1) * lord;

  let damage = 0;
  const hits: number[] = [];
  for (let k = 1; k <= spins; k++) {
    let a = armor * (1 - (Math.min(5, k - 1) / 5) * shred); // Cleaver stacks from earlier hits
    if (k >= 7) a *= 0.75; // E shreds 25% after 6 hits
    a = Math.max(0, a * (1 - pen) - lethality);
    const hit = (perSpin * 100) / (100 + a);
    hits.push(hit);
    damage += hit;
  }

  const totalHP = 690 + 98 * g + bonusHP;
  const myArmor = 38 + 4.2 * g + sum("armor");
  const myMR = 32 + 1.55 * g + sum("mr");

  return {
    damage, spins, perSpin, hits, totalAD, totalHP, bonusHP, bonusAS, crit, armorPen: pen, lethality,
    armor: myArmor, mr: myMR, haste: sum("haste"),
    effectiveHP: totalHP * (1 + myArmor / 100),
    cost: sum("cost"),
  };
}
