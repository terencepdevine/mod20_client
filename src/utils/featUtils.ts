import { AbilityType, FeatPrerequisites, FeatSummary, FeatType, ProficiencyOptionType } from "@mod20/types";
import { joinNames } from "./joinNames";

type FeatPrerequisitesType = FeatPrerequisites<AbilityType, FeatSummary, ProficiencyOptionType>;

/**
 * A feat's prerequisites as one line, in 5e's order: "Level 4+, Strength or
 * Dexterity 13+". "" when it has none.
 */
export const formatFeatPrerequisites = (prerequisites: FeatPrerequisitesType): string =>
  [
    prerequisites.minLevel !== undefined && `Level ${prerequisites.minLevel}+`,
    prerequisites.abilityScores &&
      `${joinNames(
        prerequisites.abilityScores.abilities.map((ability) => ability.name),
        prerequisites.abilityScores.mode === "any" ? "or" : "and",
      )} ${prerequisites.abilityScores.minimum}+`,
    ...(prerequisites.feats ?? []).map((feat) => `${feat.name} feat`),
    prerequisites.proficiencies?.length &&
      `Proficiency with ${joinNames(
        prerequisites.proficiencies.map((item) => item.name),
        "and",
      )}`,
    prerequisites.feature,
    prerequisites.text,
  ]
    .filter(Boolean)
    .join(", ");

/**
 * A feat's category line: "General Feat (Prerequisite: Level 4+, Strength or
 * Dexterity 13+)". featLabel is what the system calls feats ("Feat").
 */
export const formatFeatCategoryLine = (feat: FeatType, featLabel: string): string => {
  const prerequisites = formatFeatPrerequisites(feat.prerequisites);
  return `${feat.category.name} ${featLabel}${prerequisites ? ` (Prerequisite: ${prerequisites})` : ""}`;
};
