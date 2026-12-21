import { ProficiencyCategory, ProficiencyOptionType, SystemType } from "@mod20/types";
import { useSystemList } from "./useSystemList";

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
  const { data: weapon = [] } = useSystemList(system.slug, "weapon-proficiencies");
  const { data: armor = [] } = useSystemList(system.slug, "armor-proficiencies");
  const { data: tool = [] } = useSystemList(system.slug, "tool-proficiencies");
  const { data: toolGroups = [] } = useSystemList(system.slug, "tool-groups");
  const { data: languageCategories = [] } = useSystemList(system.slug, "language-categories");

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
