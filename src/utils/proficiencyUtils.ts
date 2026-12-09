import { ProficiencyCategory, ProficiencyGrantType } from "@mod20/types";
import type { ProficiencyGrantFormData } from "../types/adminTypes";

/**
 * Form check matching the API's rules: a fixed grant needs an option; a choice
 * needs a whole count of at least 1, below the number of options if any.
 * Returns true, or the first problem.
 */
export const validateProficiencyGrants = (
  grants: ProficiencyGrantFormData[],
): true | string => {
  for (const [index, grant] of grants.entries()) {
    const label = `Proficiency ${index + 1}`;
    if (grant.type === "fixed" && grant.options.length === 0) {
      return `${label}: select at least one option`;
    }
    if (grant.type === "choice") {
      const count = Number(grant.count);
      if (!Number.isInteger(count) || count < 1) {
        return `${label}: choose a whole number of at least 1`;
      }
      if (grant.options.length && count >= grant.options.length) {
        return `${label}: choose fewer than the selected options, or grant them all`;
      }
    }
  }
  return true;
};

interface ProficiencyCategoryMeta {
  label: string; // For selects, e.g. "Skill"
  one: string; // "1 skill of your choice"
  many: string; // "2 skills of your choice"
}

/**
 * Display names for every proficiency category, in display order
 */
export const PROFICIENCY_CATEGORY_META: Record<
  ProficiencyCategory,
  ProficiencyCategoryMeta
> = {
  skill: { label: "Skill", one: "skill", many: "skills" },
  weapon: { label: "Weapon", one: "weapon", many: "weapons" },
  armor: { label: "Armor", one: "kind of armor", many: "kinds of armor" },
  tool: { label: "Tool", one: "tool", many: "tools" },
};

export const PROFICIENCY_CATEGORIES = Object.keys(
  PROFICIENCY_CATEGORY_META,
) as ProficiencyCategory[];

// "A", "A and B", "A, B and C" (or "or")
const joinNames = (names: string[], conjunction: "and" | "or"): string =>
  names.length > 1
    ? `${names.slice(0, -1).join(", ")} ${conjunction} ${names[names.length - 1]}`
    : names.join("");

/**
 * A grant as prose:
 * - "Proficiency with Light Armor and Medium Armor"
 * - "Proficiency in 1 of Insight, Perception or Survival"
 * - "Proficiency in 1 skill of your choice"
 */
export const formatProficiencyGrant = (grant: ProficiencyGrantType): string => {
  const names = grant.options.map((option) => option.name);
  if (grant.type === "fixed") {
    return `Proficiency with ${joinNames(names, "and")}`;
  }
  if (names.length) {
    return `Proficiency in ${grant.count} of ${joinNames(names, "or")}`;
  }
  const { one, many } = PROFICIENCY_CATEGORY_META[grant.category];
  return `Proficiency in ${grant.count} ${grant.count === 1 ? one : many} of your choice`;
};
