import { RoleType } from "@mod20/types";
import { joinNames } from "./joinNames";
import { formatProficiencyGrant } from "./proficiencyUtils";

// The API's range for the multiclassing minimum score
export const MULTICLASS_SCORE_MIN = 1;
export const MULTICLASS_SCORE_MAX = 30;

/**
 * The "As a Multiclass Character" rule of a role: "you need a score of at
 * least 13 in Strength or Dexterity; you gain: Light Armor, Shields." The
 * prerequisites are the role's own, or its primary abilities when it has none.
 */
export const formatMulticlassRule = (
  role: Pick<RoleType, "primaryAbilities" | "multiclass">,
  minimumScore: number,
): string => {
  const { abilities, mode } = role.multiclass.prerequisites ?? role.primaryAbilities;
  const names = abilities.map((ability) => ability.name);
  const gains = role.multiclass.proficiencies.map(formatProficiencyGrant);

  const parts = [
    ...(names.length
      ? [`you need a score of at least ${minimumScore} in ${joinNames(names, mode === "all" ? "and" : "or")}`]
      : []),
    ...(gains.length ? [`you gain: ${gains.join(", ")}`] : []),
  ];
  return parts.length ? `${parts.join("; ")}.` : "no prerequisites or proficiencies.";
};
