import { RoleColumn, ScalingAmountKind, ScalingAmountType } from "@mod20/types";
import type { ScalingAmountFormData } from "../types/adminTypes";

/**
 * A scaling amount as text: "2", "Proficiency Bonus", "Charisma modifier
 * (minimum 1)", "Rages column" or "5 x level". Column amounts name a column
 * of the owning role, so pass its columns.
 */
export const formatScalingAmount = (
  amount: ScalingAmountType,
  columns: Pick<RoleColumn, "id" | "name">[] = [],
): string => {
  switch (amount.type) {
    case "fixed":
      return String(amount.value);
    case "proficiencyBonus":
      return "Proficiency Bonus";
    case "abilityModifier": {
      const modifier = `${amount.ability.name} modifier`;
      return amount.minimum ? `${modifier} (minimum ${amount.minimum})` : modifier;
    }
    case "column": {
      // The API refuses to remove a column something uses, so it is found
      const column = columns.find((roleColumn) => roleColumn.id === amount.column);
      return `${column?.name ?? "Unknown"} column`;
    }
    case "level":
      return amount.multiplier === 1 ? "Level" : `${amount.multiplier} x level`;
  }
};

/**
 * Amount types for selects, in display order
 */
export const SCALING_AMOUNT_TYPE_OPTIONS: { value: ScalingAmountKind; label: string }[] = [
  { value: "fixed", label: "Fixed number" },
  { value: "proficiencyBonus", label: "Proficiency Bonus" },
  { value: "abilityModifier", label: "Ability modifier" },
  { value: "column", label: "Class table column" },
  { value: "level", label: "Level multiple" },
];

const isWholeAtLeastOne = (text: string) => /^[1-9]\d*$/.test(text.trim());

/**
 * Form check matching the API's rules for one amount. Returns true, or the
 * problem, prefixed with label.
 */
export const validateScalingAmount = (
  amount: ScalingAmountFormData,
  label: string,
): true | string => {
  switch (amount.type) {
    case "fixed":
      return isWholeAtLeastOne(amount.value) || `${label}: enter a whole number of 1 or more`;
    case "abilityModifier":
      if (!amount.ability) return `${label}: choose an ability`;
      return !amount.minimum || isWholeAtLeastOne(amount.minimum)
        ? true
        : `${label}: the minimum must be a whole number of 1 or more`;
    case "column":
      return amount.column ? true : `${label}: choose a column`;
    case "level":
      return isWholeAtLeastOne(amount.multiplier) || `${label}: enter a whole multiplier of 1 or more`;
    default:
      return true;
  }
};
