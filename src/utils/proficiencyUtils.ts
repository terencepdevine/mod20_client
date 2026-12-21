import {
  ExpertiseCategory,
  ProficiencyCategory,
  ProficiencyGrantType,
} from "@mod20/types";
import { joinNames } from "./joinNames";
import type { ProficiencyGrantFormData } from "../types/adminTypes";

/**
 * Categories a grant can give expertise in (the API's rule)
 */
export const EXPERTISE_CATEGORIES: readonly ExpertiseCategory[] = ["skill", "tool"];

export const allowsExpertise = (category: ProficiencyCategory): boolean =>
  (EXPERTISE_CATEGORIES as readonly string[]).includes(category);

/**
 * Form check matching the API's rules: a fixed grant needs an option; a choice
 * needs a whole count of at least 1, below the number of options if any; a
 * group (tool group or language category) is offered instead of options, not
 * with them.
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
      if (grant.group && grant.options.length) {
        return `${label}: choose from a group or from options, not both`;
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
  language: { label: "Language", one: "language", many: "languages" },
};

/**
 * Categories whose choices can offer a group instead of options, and how the
 * group reads: "Choose 3: any Musical Instruments" (a tool group names its
 * tools), "Choose 2 Standard languages" (a language category describes them)
 */
export const GROUP_CATEGORIES: Partial<Record<ProficiencyCategory, { label: string; describes: boolean }>> = {
  tool: { label: "tool group", describes: false },
  language: { label: "language category", describes: true },
};

export const PROFICIENCY_CATEGORIES = Object.keys(
  PROFICIENCY_CATEGORY_META,
) as ProficiencyCategory[];

/**
 * One grant as text: "Light Armor, Medium Armor", "Choose 1: Insight,
 * Perception or Survival", "Choose 3: any Musical Instruments", "Choose 2
 * Standard languages" or "Choose 1 skill". Expertise grants: "Expertise: Thieves' Tools",
 * "Expertise: choose 1 from Insight or Perception", or with no options
 * "Expertise: choose 2 skills you're proficient in".
 */
export const formatProficiencyGrant = (grant: ProficiencyGrantType): string => {
  const names = grant.options.map((option) => option.name);
  if (grant.type === "fixed") {
    return grant.expertise ? `Expertise: ${names.join(", ")}` : names.join(", ");
  }

  const { count } = grant;
  const { one, many } = PROFICIENCY_CATEGORY_META[grant.category];
  const category = count === 1 ? one : many;
  // A describing group (language category) reads "Choose 2 Standard languages"
  if (!names.length && grant.group && GROUP_CATEGORIES[grant.category]?.describes) {
    return `Choose ${count} ${grant.group.name} ${category}`;
  }
  const from = names.length
    ? joinNames(names, "or")
    : grant.group && `any ${grant.group.name}`;

  if (grant.expertise) {
    return from
      ? `Expertise: choose ${count} from ${from}`
      : `Expertise: choose ${count} ${category} you're proficient in`;
  }
  return from ? `Choose ${count}: ${from}` : `Choose ${count} ${category}`;
};
