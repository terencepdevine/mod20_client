import { ResourceRecharge, ResourceTableMulticlass, SingleTierRow } from "@mod20/types";

/**
 * The 5e resource tables a new game system's Spellcasting starts with (SRD
 * 5.2), rows for levels 1 to 20, for "Reset to 5e". Mirrors mod20_api
 * utils/powerSystemDefaults.ts; keep the two in step.
 */
type FiveETable = { name: string; recharge: ResourceRecharge; multiclass: ResourceTableMulticlass | null } & (
  | { kind: "slots"; rows: number[][] }
  | { kind: "singleTier"; rows: SingleTierRow[] }
);

const FULL_CASTER: number[][] = [
  [2], [3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1, 1], [4, 3, 3, 3, 3, 1, 1, 1, 1], [4, 3, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 2, 1, 1],
];

// Paladin and Ranger (2024): slots from level 1
const HALF_CASTER: number[][] = [
  [2], [2], [3], [3], [4, 2], [4, 2], [4, 3], [4, 3], [4, 3, 2], [4, 3, 2],
  [4, 3, 3], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 2],
  [4, 3, 3, 3, 1], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2], [4, 3, 3, 3, 2],
];

// Eldritch Knight and Arcane Trickster: slots from level 3
const THIRD_CASTER: number[][] = [
  [], [], [2], [3], [3], [3], [4, 2], [4, 2], [4, 2], [4, 3],
  [4, 3], [4, 3], [4, 3, 2], [4, 3, 2], [4, 3, 2], [4, 3, 3], [4, 3, 3], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 1],
];

// Warlock: 1 slot, then 2 (levels 2-10), 3 (11-16) and 4 (17+); the slot
// level rises every other level to 5th at 9
const PACT_MAGIC = Array.from({ length: 20 }, (_, index) => {
  const level = index + 1;
  return { uses: level === 1 ? 1 : level <= 10 ? 2 : level <= 16 ? 3 : 4, tier: Math.min(Math.ceil(level / 2), 5) };
});

export const FIVE_E_RESOURCE_TABLES: FiveETable[] = [
  { name: "Full Caster", kind: "slots", recharge: "longRest", rows: FULL_CASTER, multiclass: { fraction: 1, rounding: "down" } },
  { name: "Half Caster", kind: "slots", recharge: "longRest", rows: HALF_CASTER, multiclass: { fraction: 0.5, rounding: "up" } },
  { name: "Third Caster", kind: "slots", recharge: "longRest", rows: THIRD_CASTER, multiclass: { fraction: 0.333, rounding: "down" } },
  { name: "Pact Magic", kind: "singleTier", recharge: "shortRest", rows: PACT_MAGIC, multiclass: null },
];

/** The 5e table a table can reset to: the one with its name and kind */
export const fiveETableFor = (name: string, kind: string): FiveETable | undefined =>
  FIVE_E_RESOURCE_TABLES.find((table) => table.name === name.trim() && table.kind === kind);
