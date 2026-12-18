import { RoleColumnFormat } from "@mod20/types";
import type { RoleColumnFormData } from "../types/adminTypes";

// The API's limits (mod20_api utils/roleColumns.ts)
export const MAX_ROLE_COLUMNS = 10;
export const ROLE_COLUMN_NAME_MAX_LENGTH = 40;
export const ROLE_COLUMN_TEXT_MAX_LENGTH = 20;

interface RoleColumnFormatMeta {
  label: string; // For selects
  // "dice such as 1d6", for messages and placeholders; distances name the
  // system's distance unit
  hint: (distanceUnit: string) => string;
  // A trimmed, non-empty value
  isValid: (value: string, distanceUnit: string) => boolean;
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Every column format, in display order, with the API's rules: whole numbers
 * of 0 or more, NdM dice, +N or -N bonuses, distances in the system's unit
 * ("10 ft"; the API also takes "10ft"), and short text
 */
export const ROLE_COLUMN_FORMATS: Record<RoleColumnFormat, RoleColumnFormatMeta> = {
  number: {
    label: "Number",
    hint: () => "a whole number of 0 or more",
    isValid: (value) => /^\d{1,6}$/.test(value),
  },
  dice: {
    label: "Dice",
    hint: () => "dice such as 1d6",
    isValid: (value) => /^[1-9]\d{0,2}d[1-9]\d{0,2}$/i.test(value),
  },
  bonus: {
    label: "Bonus",
    hint: () => "a bonus such as +2 or -1",
    isValid: (value) => /^[+-]\d{1,3}$/.test(value),
  },
  distance: {
    label: "Distance",
    hint: (distanceUnit) => `a distance such as 10 ${distanceUnit}`,
    isValid: (value, distanceUnit) =>
      new RegExp(`^\\d{1,5}\\s*${escapeRegExp(distanceUnit)}\\.?$`, "i").test(value),
  },
  text: {
    label: "Text",
    hint: () => `text of ${ROLE_COLUMN_TEXT_MAX_LENGTH} characters or fewer`,
    isValid: (value) => value.length <= ROLE_COLUMN_TEXT_MAX_LENGTH,
  },
};

export const ROLE_COLUMN_FORMAT_OPTIONS = (
  Object.keys(ROLE_COLUMN_FORMATS) as RoleColumnFormat[]
).map((format) => ({ value: format, label: ROLE_COLUMN_FORMATS[format].label }));

/**
 * The problem with one cell, or null. An empty cell is no value at that
 * level (shown as a dash).
 */
export const cellProblem = (
  format: RoleColumnFormat,
  value: string,
  distanceUnit: string,
): string | null => {
  const trimmed = value.trim();
  if (!trimmed || ROLE_COLUMN_FORMATS[format].isValid(trimmed, distanceUnit)) return null;
  return `"${trimmed}" is not ${ROLE_COLUMN_FORMATS[format].hint(distanceUnit)}`;
};

/**
 * The problem with a column's name among all the names, or null: 1 to 40
 * characters, unique ignoring case
 */
export const columnNameProblem = (names: string[], index: number): string | null => {
  const name = names[index].trim();
  if (!name || name.length > ROLE_COLUMN_NAME_MAX_LENGTH) {
    return `A column needs a name of 1 to ${ROLE_COLUMN_NAME_MAX_LENGTH} characters`;
  }
  const clash = names.findIndex(
    (other, otherIndex) => otherIndex !== index && other.trim().toLowerCase() === name.toLowerCase(),
  );
  return clash === -1 ? null : `Two columns are named "${name}"`;
};

/**
 * Form check matching the API's rules for a role's columns: at most 10, valid
 * unique names, one value per level, each valid for its format. Returns true,
 * or the first problem.
 */
export const validateRoleColumns = (
  columns: RoleColumnFormData[],
  maxLevel: number,
  distanceUnit: string,
): true | string => {
  if (columns.length > MAX_ROLE_COLUMNS) {
    return `A role can have at most ${MAX_ROLE_COLUMNS} columns`;
  }
  const names = columns.map((column) => column.name);
  for (const [index, column] of columns.entries()) {
    const nameProblem = columnNameProblem(names, index);
    if (nameProblem) return nameProblem;
    if (column.values.length !== maxLevel) {
      return `Column "${column.name.trim()}" needs one value per level (${maxLevel})`;
    }
    for (const [levelIndex, value] of column.values.entries()) {
      const problem = cellProblem(column.format, value, distanceUnit);
      if (problem) return `Column "${column.name.trim()}", level ${levelIndex + 1}: ${problem}`;
    }
  }
  return true;
};

/**
 * Values fitted to maxLevel like the API does: extra levels repeat the last
 * value, levels past maxLevel are dropped
 */
export const fitValues = (values: string[], maxLevel: number): string[] =>
  values.length >= maxLevel
    ? values.slice(0, maxLevel)
    : [...values, ...Array(maxLevel - values.length).fill(values[values.length - 1] ?? "")];
