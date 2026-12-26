import {
  FeatureChoiceOption,
  FeatureChoiceType,
  FeatureUsesType,
  FeatureWeaponMasteryType,
  RoleColumn,
} from "@mod20/types";
import type {
  FeatureChoiceFormData,
  FeatureUsesFormData,
  FeatureWeaponMasteryFormData,
} from "../types/adminTypes";
import { joinNames } from "./joinNames";
import { formatScalingAmount, scalingAmountPhrase, validateScalingAmount } from "./scalingAmount";
import { withArticle } from "./roleUtils";

/**
 * A feature's uses as text, its recharges' names from the system's list:
 * "Uses: The Rages column. Regain 1 on a Short Rest, all on a Long Rest."
 * or "Uses: Your Charisma modifier (minimum 1). Regain all on a Long Rest."
 * roleName words a level amount as that role's ("half your Cleric level").
 */
export const formatFeatureUses = (
  uses: FeatureUsesType,
  columns: Pick<RoleColumn, "id" | "name">[],
  roleName?: string,
): string => {
  const amount = `Uses: ${formatScalingAmount(uses.amount, columns, roleName)}.`;
  const all = withArticle(uses.recharge.name);
  if (!uses.partialRegain) return `${amount} Regain all on ${all}.`;
  const regain = scalingAmountPhrase(uses.partialRegain.amount, columns, roleName);
  return `${amount} Regain ${regain} on ${withArticle(uses.partialRegain.recharge.name)}, all on ${all}.`;
};

/**
 * Form check matching the API's rules for a feature's uses. Returns true, or
 * the first problem.
 */
export const validateFeatureUses = (
  uses: FeatureUsesFormData,
  columns: Pick<RoleColumn, "id" | "name" | "format">[] = [],
): true | string => {
  const amount = validateScalingAmount(uses.amount, "Uses", columns);
  if (amount !== true) return amount;
  if (!uses.recharge) return "Uses: choose what regains them";
  if (!uses.hasPartialRegain) return true;
  if (!uses.partialRegain.recharge) return "Partial regain: choose what regains some uses";
  if (uses.partialRegain.recharge === uses.recharge) {
    return "Partial regain: choose a different recharge from the one that regains all uses";
  }
  return validateScalingAmount(uses.partialRegain.amount, "Partial regain", columns);
};

// The API's limits
export const MAX_FEATURE_CHOICES = 5;
export const MAX_CHOICE_OPTIONS = 60;

/**
 * A choice's heading: "Choose 2 Metamagic options:" for a fixed count,
 * otherwise "Choose Eldritch Invocations (number: Invocations column):"
 */
export const formatChoiceHeading = (
  choice: FeatureChoiceType,
  columns: Pick<RoleColumn, "id" | "name">[],
): string =>
  choice.count.type === "fixed"
    ? `Choose ${choice.count.value} ${choice.name}:`
    : `Choose ${choice.name} (number: ${formatScalingAmount(choice.count, columns)}):`;

/**
 * An option's details: "Level 5+", "Prerequisite: Pact of the Blade"
 */
export const formatChoiceOptionDetails = (option: FeatureChoiceOption): string[] => [
  ...(option.minLevel ? [`Level ${option.minLevel}+`] : []),
  ...(option.prerequisite ? [`Prerequisite: ${option.prerequisite}`] : []),
];

/**
 * Form check matching the API's rules for a feature's choices: names, counts
 * and option levels from the feature's level to maxLevel. Returns true, or
 * the first problem.
 */
export const validateFeatureChoices = (
  choices: FeatureChoiceFormData[],
  featureLevel: number,
  maxLevel: number,
): true | string => {
  const distinct = (names: string[]) =>
    new Set(names.map((name) => name.trim().toLowerCase())).size === names.length;

  if (!distinct(choices.map((choice) => choice.name))) return "Two choices have the same name";
  for (const [index, choice] of choices.entries()) {
    const label = choice.name.trim() ? `Choice "${choice.name.trim()}"` : `Choice ${index + 1}`;
    if (!choice.name.trim()) return `${label} needs a name`;
    if (!choice.options.length) return `${label} needs at least one option`;
    if (choice.options.some((option) => !option.name.trim())) return `${label}: every option needs a name`;
    if (!distinct(choice.options.map((option) => option.name))) {
      return `${label} has two options with the same name`;
    }
    const count = validateScalingAmount(choice.count, `${label}: how many`);
    if (count !== true) return count;
    if (choice.count.type === "fixed" && Number(choice.count.value) > choice.options.length) {
      return `${label}: can't choose more than its ${choice.options.length} options`;
    }
    const badLevel = choice.options.find((option) => {
      if (!option.minLevel) return false;
      const level = Number(option.minLevel);
      return !Number.isInteger(level) || level < featureLevel || level > maxLevel;
    });
    if (badLevel) {
      return `${label}, "${badLevel.name}": the minimum level must be from ${featureLevel} to ${maxLevel}`;
    }
  }
  return true;
};

/**
 * The weapons Weapon Mastery covers: "Simple or Martial weapons",
 * "Simple or Martial melee weapons"
 */
export const formatWeaponMasteryWeapons = (weaponMastery: FeatureWeaponMasteryType): string =>
  `${joinNames(
    weaponMastery.categories.map((category) => category.name),
    "or",
  )} ${weaponMastery.kind ? `${weaponMastery.kind} ` : ""}weapons`;

/**
 * How many kinds of weapons: "2 kinds", or for a scaling count "a number of
 * kinds (Weapon Mastery column)" split around the weapons, as the sentence
 * needs them
 */
export const formatWeaponMasteryCount = (
  weaponMastery: FeatureWeaponMasteryType,
  columns: Pick<RoleColumn, "id" | "name">[],
): { before: string; after: string } =>
  weaponMastery.count.type === "fixed"
    ? {
        before: `${weaponMastery.count.value} ${weaponMastery.count.value === 1 ? "kind" : "kinds"} of`,
        after: "",
      }
    : {
        before: "a number of kinds of",
        after: ` (number: ${formatScalingAmount(weaponMastery.count, columns)})`,
      };

/**
 * Form check matching the API's rules for Weapon Mastery. Returns true, or
 * the first problem.
 */
export const validateFeatureWeaponMastery = (
  weaponMastery: FeatureWeaponMasteryFormData,
): true | string => {
  const count = validateScalingAmount(weaponMastery.count, "Weapon Mastery count");
  if (count !== true) return count;
  return weaponMastery.categories.length > 0 || "Weapon Mastery needs at least one weapon category";
};
