import { AbilityListInput, AbilityType, SkillListInput, SkillType } from "@mod20/types";
import { saveList } from "./apiClient";

/*
 * Each saves a system's whole list: items with an id are updated, items
 * without one are created, and items left out are deleted. Order follows the
 * array.
 */

export const saveAbilities = (systemSlug: string, list: AbilityListInput): Promise<AbilityType[]> =>
  saveList("PUT", `/systems/${systemSlug}/abilities`, list, "Failed saving abilities");

export const saveSkills = (systemSlug: string, list: SkillListInput): Promise<SkillType[]> =>
  saveList("PUT", `/systems/${systemSlug}/skills`, list, "Failed saving skills");
