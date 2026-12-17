import { ProficiencyCategory, ProficiencyOptionType, SkillType } from "@mod20/types";
import { useSystemList } from "./useSystemList";

/**
 * What proficiency grants can offer in a system: each category's options
 * (its skills and proficiency lists), and the tool groups a tool choice can
 * offer instead ("Choose 3 Musical Instruments")
 */
export interface ProficiencySources {
  optionsByCategory: Record<ProficiencyCategory, ProficiencyOptionType[]>;
  toolGroups: ProficiencyOptionType[];
}

export function useProficiencySources(
  systemSlug: string,
  skills: SkillType[] = [],
): ProficiencySources {
  const { data: weapon = [] } = useSystemList(systemSlug, "weapon-proficiencies");
  const { data: armor = [] } = useSystemList(systemSlug, "armor-proficiencies");
  const { data: tool = [] } = useSystemList(systemSlug, "tool-proficiencies");
  const { data: toolGroups = [] } = useSystemList(systemSlug, "tool-groups");

  return {
    optionsByCategory: { skill: skills, weapon, armor, tool },
    toolGroups,
  };
}
