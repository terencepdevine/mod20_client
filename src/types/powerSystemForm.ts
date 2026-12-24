import {
  PowerSystemFormulas,
  PowerSystemInput,
  PowerSystemRules,
  PowerSystemType,
  ResourceRecharge,
  ResourceTable,
  ResourceTableInput,
  ResourceTableKind,
  SingleTierRow,
} from "@mod20/types";
import { newDraftKey } from "../utils/draftKey";

// The API's limits (mod20_api utils/powerSystemInput.ts)
export const POWER_SYSTEM_NAME_MIN_LENGTH = 2;
export const POWER_SYSTEM_NAME_MAX_LENGTH = 40;
export const LABEL_MAX_LENGTH = 30;
export const MAX_TIER_MIN = 0;
export const MAX_TIER_MAX = 20;
export const ITEM_NAME_MAX_LENGTH = 40;
export const ABBREVIATION_MAX_LENGTH = 5;
export const MAX_CATEGORIES = 30;
export const MAX_COMPONENTS = 10;
export const MAX_RESOURCE_TABLES = 10;
export const RESOURCE_VALUE_MAX = 999;

export const RESOURCE_TABLE_KIND_OPTIONS: Array<{ value: ResourceTableKind; label: string }> = [
  { value: "slots", label: "Slots by tier" },
  { value: "singleTier", label: "Uses at one tier" },
  { value: "pool", label: "Point pool" },
  { value: "capacity", label: "Capacity" },
];

export const RECHARGE_OPTIONS: Array<{ value: ResourceRecharge; label: string }> = [
  { value: "longRest", label: "Long rest" },
  { value: "shortRest", label: "Short rest" },
];

// How a table counts toward multiclassing, as one select ("" = not at all)
export const MULTICLASS_OPTIONS = [
  { value: "", label: "Doesn't count" },
  { value: "1:down", label: "Full (whole level)" },
  { value: "0.5:up", label: "Half, rounding up" },
  { value: "0.5:down", label: "Half, rounding down" },
  { value: "0.333:down", label: "Third, rounding down" },
  { value: "0.333:up", label: "Third, rounding up" },
];

export interface PowerCategoryFormData {
  key: string;
  id?: string;
  name: string;
  description: string;
}

export interface PowerComponentFormData {
  key: string;
  id?: string;
  name: string;
  abbreviation: string;
  hasDetails: boolean;
  hasCost: boolean;
  canBeConsumed: boolean;
}

/**
 * A resource table in a form. rows holds one row of cell text per level,
 * with the kind's columns: slots one per tier, singleTier [uses, tier],
 * pool [points], capacity [capacity]. tierCosts is for pool tables.
 */
export interface ResourceTableFormData {
  key: string;
  id?: string;
  name: string;
  kind: ResourceTableKind;
  recharge: ResourceRecharge;
  unit: string;
  rows: string[][];
  tierCosts: string[];
  multiclass: string; // A MULTICLASS_OPTIONS value
}

export interface PowerSystemFormData {
  name: string;
  description: string;
  order: string;
  maxTier: string;
  labels: {
    powerSingular: string;
    powerPlural: string;
    tier: string;
    tierZero: string; // Empty: no tier 0
    prepared: string;
    focus: string;
    book: string;
  };
  rules: PowerSystemRules;
  formulas: Omit<PowerSystemFormulas, "saveDC"> & {
    saveDC: Omit<PowerSystemFormulas["saveDC"], "base"> & { base: string };
  };
  categories: PowerCategoryFormData[];
  components: PowerComponentFormData[];
  resourceTables: ResourceTableFormData[];
  multiclassTable: string; // A saved table's id, or "" for none
}

/** The column headers of a kind's rows: "Level 1" ... for slots */
export const tableColumns = (kind: ResourceTableKind, maxTier: number, tierLabel: string, unit: string): string[] => {
  switch (kind) {
    case "slots":
      return Array.from({ length: maxTier }, (_, tier) => `${tierLabel} ${tier + 1}`);
    case "singleTier":
      return ["Uses", tierLabel];
    case "pool":
      return [unit || "Points"];
    case "capacity":
      return [unit || "Capacity"];
  }
};

/** A row's cells for a kind, empty ones "0" (a singleTier tier "1") */
const emptyRow = (kind: ResourceTableKind, maxTier: number): string[] =>
  kind === "slots" ? Array(maxTier).fill("0") : kind === "singleTier" ? ["0", "1"] : ["0"];

/**
 * A form table fitted to the game system's maxLevel and the power system's
 * maxTier, as the API stores it: extra levels repeat the last row, slots rows
 * widened with "0" or trimmed, pool costs widened with the last cost.
 */
export const fitTableForm = (
  table: ResourceTableFormData,
  maxLevel: number,
  maxTier: number,
): ResourceTableFormData => {
  const width = emptyRow(table.kind, maxTier).length;
  const rows = Array.from({ length: maxLevel }, (_, level) => {
    const row = table.rows[level] ?? table.rows[table.rows.length - 1] ?? emptyRow(table.kind, maxTier);
    return Array.from({ length: width }, (_, column) => row[column] ?? "0");
  });
  const lastCost = table.tierCosts[table.tierCosts.length - 1] ?? "0";
  const tierCosts =
    table.kind === "pool" ? Array.from({ length: maxTier }, (_, tier) => table.tierCosts[tier] ?? lastCost) : [];
  return { ...table, rows, tierCosts };
};

/** A new empty table of a kind */
export const newResourceTable = (
  name: string,
  kind: ResourceTableKind,
  maxLevel: number,
  maxTier: number,
): ResourceTableFormData =>
  fitTableForm(
    {
      key: newDraftKey(),
      name,
      kind,
      recharge: "longRest",
      unit: kind === "pool" ? "Points" : kind === "capacity" ? "Capacity" : "",
      rows: [],
      tierCosts: [],
      multiclass: "",
    },
    maxLevel,
    maxTier,
  );

const multiclassValue = (table: Pick<ResourceTable, "multiclass">): string =>
  table.multiclass ? `${table.multiclass.fraction}:${table.multiclass.rounding}` : "";

// A table's kind with its rows' shape
type TableRows =
  | { kind: "slots"; rows: number[][] }
  | { kind: "singleTier"; rows: SingleTierRow[] }
  | { kind: "pool" | "capacity"; rows: number[] };

/** A stored (or 5e) table's rows as form cells */
export const tableRowsToForm = (table: TableRows): string[][] => {
  switch (table.kind) {
    case "slots":
      return table.rows.map((row) => row.map(String));
    case "singleTier":
      return table.rows.map((row) => [String(row.uses), String(row.tier)]);
    default:
      return table.rows.map((value) => [String(value)]);
  }
};

export const resourceTableToFormData = (table: ResourceTable): ResourceTableFormData => ({
  key: table.id,
  id: table.id,
  name: table.name,
  kind: table.kind,
  recharge: table.recharge,
  unit: table.kind === "pool" || table.kind === "capacity" ? table.unit : "",
  rows: tableRowsToForm(table),
  tierCosts: table.kind === "pool" ? table.tierCosts.map(String) : [],
  multiclass: multiclassValue(table),
});

/** The settings a new power system starts with: the 5e labels and rules, no lists */
const NEW_POWER_SYSTEM: PowerSystemFormData = {
  name: "",
  description: "",
  order: "0",
  maxTier: "9",
  labels: {
    powerSingular: "Spell",
    powerPlural: "Spells",
    tier: "Level",
    tierZero: "Cantrip",
    prepared: "Prepared",
    focus: "Spellcasting Focus",
    book: "Spellbook",
  },
  rules: {
    ritual: { enabled: true, label: "Ritual" },
    concentration: { enabled: true, label: "Concentration" },
    book: { enabled: true },
    focus: { enabled: true },
  },
  formulas: {
    saveDC: { enabled: true, base: "8", addAbility: true, addProficiencyBonus: true },
    attack: { enabled: true, addAbility: true, addProficiencyBonus: true },
  },
  categories: [],
  components: [],
  resourceTables: [],
  multiclassTable: "",
};

export const createPowerSystemFormData = (powerSystem?: PowerSystemType): PowerSystemFormData =>
  powerSystem
    ? {
        name: powerSystem.name,
        description: powerSystem.description ?? "",
        order: String(powerSystem.order),
        maxTier: String(powerSystem.maxTier),
        labels: {
          powerSingular: powerSystem.labels.power.singular,
          powerPlural: powerSystem.labels.power.plural,
          tier: powerSystem.labels.tier,
          tierZero: powerSystem.labels.tierZero ?? "",
          prepared: powerSystem.labels.prepared,
          focus: powerSystem.labels.focus,
          book: powerSystem.labels.book,
        },
        rules: powerSystem.rules,
        formulas: {
          saveDC: { ...powerSystem.formulas.saveDC, base: String(powerSystem.formulas.saveDC.base) },
          attack: powerSystem.formulas.attack,
        },
        categories: powerSystem.categories.map((category) => ({
          key: category.id,
          id: category.id,
          name: category.name,
          description: category.description ?? "",
        })),
        components: powerSystem.components.map((component) => ({ key: component.id, ...component })),
        resourceTables: powerSystem.resourceTables.map(resourceTableToFormData),
        multiclassTable: powerSystem.multiclassTable ?? "",
      }
    : NEW_POWER_SYSTEM;

const toNumber = (text: string) => Number(text.trim());

const tableToInput = (table: ResourceTableFormData): ResourceTableInput => {
  const [fraction, rounding] = table.multiclass.split(":");
  const base = {
    ...(table.id && { id: table.id }),
    name: table.name.trim(),
    recharge: table.recharge,
    multiclass: table.multiclass
      ? { fraction: Number(fraction) as 1 | 0.5 | 0.333, rounding: rounding as "down" | "up" }
      : null,
  };
  switch (table.kind) {
    case "slots":
      return { ...base, kind: "slots", rows: table.rows.map((row) => row.map(toNumber)) };
    case "singleTier":
      return { ...base, kind: "singleTier", rows: table.rows.map(([uses, tier]) => ({ uses: toNumber(uses), tier: toNumber(tier) })) };
    case "pool":
      return {
        ...base,
        kind: "pool",
        unit: table.unit.trim(),
        rows: table.rows.map(([points]) => toNumber(points)),
        tierCosts: table.tierCosts.map(toNumber),
      };
    case "capacity":
      return { ...base, kind: "capacity", unit: table.unit.trim(), rows: table.rows.map(([capacity]) => toNumber(capacity)) };
  }
};

export const powerSystemFormToInput = (data: PowerSystemFormData): PowerSystemInput => ({
  name: data.name.trim(),
  description: data.description,
  order: toNumber(data.order),
  maxTier: toNumber(data.maxTier),
  labels: {
    power: { singular: data.labels.powerSingular.trim(), plural: data.labels.powerPlural.trim() },
    tier: data.labels.tier.trim(),
    ...(data.labels.tierZero.trim() && { tierZero: data.labels.tierZero.trim() }),
    prepared: data.labels.prepared.trim(),
    focus: data.labels.focus.trim(),
    book: data.labels.book.trim(),
  },
  rules: data.rules,
  formulas: { ...data.formulas, saveDC: { ...data.formulas.saveDC, base: toNumber(data.formulas.saveDC.base) } },
  categories: data.categories.map(({ id, name, description }) => ({
    ...(id && { id }),
    name: name.trim(),
    ...(description && { description }),
  })),
  components: data.components.map((component) => ({
    ...(component.id && { id: component.id }),
    name: component.name.trim(),
    abbreviation: component.abbreviation.trim(),
    hasDetails: component.hasDetails,
    hasCost: component.hasCost,
    canBeConsumed: component.canBeConsumed,
  })),
  resourceTables: data.resourceTables.map(tableToInput),
  multiclassTable: data.multiclassTable || null,
});

const isWhole = (text: string, min: number, max: number) => {
  const value = Number(text);
  return text.trim() !== "" && Number.isInteger(value) && value >= min && value <= max;
};

/** Names unique in a list, ignoring case: the first clash, or null */
const repeatedName = (names: string[]): string | null => {
  const seen = new Set<string>();
  for (const name of names.map((entry) => entry.trim().toLowerCase())) {
    if (seen.has(name)) return name;
    seen.add(name);
  }
  return null;
};

/** A cell's problem, or null: whole numbers 0 to 999, tiers 1 to maxTier */
export const resourceCellProblem = (
  kind: ResourceTableKind,
  column: number,
  text: string,
  maxTier: number,
): string | null => {
  if (kind === "singleTier" && column === 1) {
    return isWhole(text, 1, maxTier) ? null : `A tier from 1 to ${maxTier}`;
  }
  return isWhole(text, 0, RESOURCE_VALUE_MAX) ? null : `A whole number from 0 to ${RESOURCE_VALUE_MAX}`;
};

/**
 * Form check matching the API's rules for the lists and tables. Returns
 * true, or the first problem.
 */
export const validatePowerSystemLists = (data: PowerSystemFormData): true | string => {
  const maxTier = Number(data.maxTier);
  const lists = [
    { label: "category", names: data.categories.map((category) => category.name) },
    { label: "component", names: data.components.map((component) => component.name) },
    { label: "resource table", names: data.resourceTables.map((table) => table.name) },
  ];
  for (const { label, names } of lists) {
    const empty = names.findIndex((name) => !name.trim() || name.trim().length > ITEM_NAME_MAX_LENGTH);
    if (empty !== -1) return `Every ${label} needs a name of 1 to ${ITEM_NAME_MAX_LENGTH} characters`;
    const repeated = repeatedName(names);
    if (repeated) return `Two of the ${label}s are named "${repeated}"`;
  }
  const abbreviations = data.components.map((component) => component.abbreviation);
  if (abbreviations.some((abbreviation) => !abbreviation.trim() || abbreviation.trim().length > ABBREVIATION_MAX_LENGTH)) {
    return `Every component needs an abbreviation of 1 to ${ABBREVIATION_MAX_LENGTH} characters`;
  }
  const repeatedAbbreviation = repeatedName(abbreviations);
  if (repeatedAbbreviation) return `Two components are abbreviated "${repeatedAbbreviation}"`;

  for (const table of data.resourceTables) {
    if ((table.kind === "pool" || table.kind === "capacity") && (!table.unit.trim() || table.unit.trim().length > LABEL_MAX_LENGTH)) {
      return `"${table.name}": the unit needs 1 to ${LABEL_MAX_LENGTH} characters`;
    }
    for (const [level, row] of table.rows.entries()) {
      for (const [column, cell] of row.entries()) {
        const problem = resourceCellProblem(table.kind, column, cell, maxTier);
        if (problem) return `"${table.name}", level ${level + 1}: ${problem.toLowerCase()}`;
      }
    }
    if (table.tierCosts.some((cost) => !isWhole(cost, 0, RESOURCE_VALUE_MAX))) {
      return `"${table.name}": tier costs are whole numbers from 0 to ${RESOURCE_VALUE_MAX}`;
    }
  }
  return true;
};
