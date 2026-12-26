import { RoleColumn, RoleColumnFormat, ScalingAmountKind, ScalingAmountPart, ScalingAmountType, AbilityType } from "@mod20/types";
import type { ScalingAmountFormData, ScalingAmountPartFormData } from "../types/adminTypes";

/** Column formats whose values are numbers an amount can count (the API's NUMERIC_COLUMN_FORMATS) */
export const NUMERIC_COLUMN_FORMATS: readonly RoleColumnFormat[] = ["number", "bonus", "distance"];

type Columns = Pick<RoleColumn, "id" | "name">[];

// "half", "a third of", "2/5 of": a level's multiplier over its divisor
const fractionOf = (multiplier: number, divisor: number): string => {
  if (multiplier === 1 && divisor === 2) return "half";
  if (multiplier === 1 && divisor === 3) return "a third of";
  if (multiplier === 1 && divisor === 4) return "a quarter of";
  return `${multiplier}/${divisor} of`;
};

// One part, in lower case: "your level", "half your Cleric level, rounded up"
const partPhrase = (part: ScalingAmountPart<AbilityType>, columns: Columns, roleName?: string): string => {
  switch (part.type) {
    case "fixed":
      return String(part.value);
    case "proficiencyBonus":
      return "your Proficiency Bonus";
    case "abilityModifier":
      return `your ${part.ability.name} modifier`;
    case "column": {
      // The API refuses to remove a column something uses, so it is found
      const column = columns.find((roleColumn) => roleColumn.id === part.column);
      return `the ${column?.name ?? "Unknown"} column`;
    }
    case "level": {
      const level = roleName ? `your ${roleName} level` : "your level";
      if (part.divisor && part.divisor > 1) {
        return `${fractionOf(part.multiplier, part.divisor)} ${level}, rounded ${part.rounding ?? "down"}`;
      }
      if (part.multiplier === 1) return level;
      return part.multiplier === 2 ? `twice ${level}` : `${part.multiplier} times ${level}`;
    }
  }
};

/**
 * A scaling amount as a phrase, starting in lower case: "2", "your
 * Proficiency Bonus", "your Charisma modifier (minimum 1)", "the Rages
 * column", "5 times your level", "half your Cleric level, rounded up",
 * "twice your Wizard level plus your Intelligence modifier". Column amounts
 * name a column of the owning role, so pass its columns; roleName words a
 * level amount as that role's level.
 */
export const scalingAmountPhrase = (amount: ScalingAmountType, columns: Columns = [], roleName?: string): string => {
  const parts = [amount, ...(amount.plus ? [amount.plus] : [])];
  const minimum = parts.find((part) => part.type === "abilityModifier" && part.minimum !== undefined);
  const phrase = parts.map((part) => partPhrase(part, columns, roleName)).join(" plus ");
  return minimum?.type === "abilityModifier" ? `${phrase} (minimum ${minimum.minimum})` : phrase;
};

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** A scaling amount as text that starts a sentence: "Half your Cleric level, rounded up" */
export const formatScalingAmount = (amount: ScalingAmountType, columns: Columns = [], roleName?: string): string =>
  capitalize(scalingAmountPhrase(amount, columns, roleName));

/**
 * Amount types for selects, in display order
 */
export const SCALING_AMOUNT_TYPE_OPTIONS: { value: ScalingAmountKind; label: string }[] = [
  { value: "fixed", label: "Fixed number" },
  { value: "proficiencyBonus", label: "Proficiency Bonus" },
  { value: "abilityModifier", label: "Ability modifier" },
  { value: "column", label: "Class table column" },
  { value: "level", label: "Level" },
];

const isWhole = (text: string, min: number) => /^\d+$/.test(text.trim()) && Number(text) >= min;

const validatePart = (
  amount: ScalingAmountPartFormData,
  label: string,
  columns: Pick<RoleColumn, "id" | "name" | "format">[],
): true | string => {
  switch (amount.type) {
    case "fixed":
      return isWhole(amount.value, 1) || `${label}: enter a whole number of 1 or more`;
    case "abilityModifier":
      if (!amount.ability) return `${label}: choose an ability`;
      return !amount.minimum || isWhole(amount.minimum, 0)
        ? true
        : `${label}: the minimum must be a whole number of 0 or more`;
    case "column": {
      const column = columns.find((entry) => entry.id === amount.column);
      if (!amount.column) return `${label}: choose a column`;
      return !column || NUMERIC_COLUMN_FORMATS.includes(column.format)
        ? true
        : `${label}: the ${column.name} column holds ${column.format}, not numbers`;
    }
    case "level":
      if (!isWhole(amount.multiplier, 1)) return `${label}: enter a whole multiplier of 1 or more`;
      if (amount.divisor && !isWhole(amount.divisor, 1)) return `${label}: enter a whole divisor of 1 or more`;
      return true;
    default:
      return true;
  }
};

/**
 * Form check matching the API's rules for one amount and its plus. Returns
 * true, or the problem, prefixed with label. columns (with their formats)
 * check that a column amount counts numbers.
 */
export const validateScalingAmount = (
  amount: ScalingAmountFormData,
  label: string,
  columns: Pick<RoleColumn, "id" | "name" | "format">[] = [],
): true | string => {
  const own = validatePart(amount, label, columns);
  if (own !== true || !amount.hasPlus) return own;
  const plus = validatePart(amount.plus, `${label} (plus)`, columns);
  if (plus !== true) return plus;
  const minimums = [amount, amount.plus].filter((part) => part.type === "abilityModifier" && part.minimum.trim() !== "");
  return minimums.length > 1 ? `${label}: only one part can have a minimum` : true;
};
