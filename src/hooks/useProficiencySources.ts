import { ProficiencyCategory, ProficiencyOptionType, SystemType } from "@mod20/types";
import { useSystemLists } from "./useSystemList";

// The lists proficiency grants offer, loaded together
const PROFICIENCY_LISTS = ["weapon-proficiencies", "armor-proficiencies", "tool-proficiencies", "tool-groups", "language-categories"] as const;

/**
 * What proficiency grants can offer in a system: each category's options
 * (its skills, languages and proficiency lists), and the groups a choice can
 * offer instead: tool groups ("Choose 3 Musical Instruments") and language
 * categories ("Choose 2 Standard languages")
 */
export interface ProficiencySources {
  optionsByCategory: Record<ProficiencyCategory, ProficiencyOptionType[]>;
  groupsByCategory: Partial<Record<ProficiencyCategory, ProficiencyOptionType[]>>;
}

export function useProficiencySources(system: SystemType): ProficiencySources {
  const { lists } = useSystemLists(system.slug, PROFICIENCY_LISTS);
  const {
    "weapon-proficiencies": weapon,
    "armor-proficiencies": armor,
    "tool-proficiencies": tool,
    "tool-groups": toolGroups,
    "language-categories": languageCategories,
  } = lists;

  return {
    optionsByCategory: {
      skill: system.gameplay.skills ?? [],
      weapon,
      armor,
      tool,
      language: system.gameplay.languages ?? [],
    },
    groupsByCategory: { tool: toolGroups, language: languageCategories },
  };
}
