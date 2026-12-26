import { RolePrimaryAbilities, RoleType } from "@mod20/types";
import { SelectOption } from "../components/Select/Select";
import { joinNames } from "./joinNames";

/** Hit die options for a role: the system's dice (gameplay.hitDice) */
export const hitDieOptions = (hitDice: number[]): SelectOption[] =>
  hitDice.map((die) => ({ value: String(die), label: `D${die}` }));

/**
 * Merges role data with local image changes for display
 */
export const mergeRoleWithLocalChanges = (
  role: RoleType | null | undefined,
  localImageChanges: {
    backgroundImageId?: string | null;
    images?: Array<{ imageId: string; orderby: number }>;
  }
) => {
  if (!role) return null;

  return {
    ...role,
    ...localImageChanges,
  };
};
/**
 * A role's primary abilities as text: "Strength or Dexterity" (mode "any",
 * Fighter), "Dexterity and Wisdom" (mode "all", Monk). Three read
 * "Strength, Dexterity or Constitution". Empty when the role has none.
 */
export const formatPrimaryAbilities = (
  role: { primaryAbilities: RolePrimaryAbilities<{ name: string }> },
): string => {
  const names = role.primaryAbilities.abilities.map((ability) => ability.name);
  return joinNames(names, role.primaryAbilities.mode === "all" ? "and" : "or");
};

/**
 * A name with "a" or "an" by its first letter: "a Fighter", "an Artificer",
 * "a Long Rest"
 */
export const withArticle = (name: string): string =>
  `${/^[aeiou]/i.test(name.trim()) ? "an" : "a"} ${name}`;
