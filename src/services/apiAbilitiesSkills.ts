import {
  AbilityListInput,
  AbilityType,
  SkillListInput,
  SkillType,
} from "@mod20/types";
import { getAuthHeaders } from "../utils/fetchWithAuth";

const API_URL = "http://127.0.0.1:3000/api/v1";

/**
 * Saves a system's whole list: items with an id are updated, items without
 * one are created, and items left out are deleted. Order follows the array.
 */
async function saveList<TItem>(
  systemSlug: string,
  path: "abilities" | "skills",
  list: unknown,
): Promise<TItem[]> {
  const res = await fetch(`${API_URL}/systems/${systemSlug}/${path}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(list),
  });

  if (!res.ok) {
    const errorData = await res
      .json()
      .catch(() => ({ message: res.statusText }));
    throw new Error(errorData.message || `Failed saving ${path}`);
  }

  const { data }: { data: { items: TItem[] } } = await res.json();
  return data.items;
}

export const saveAbilities = (systemSlug: string, list: AbilityListInput) =>
  saveList<AbilityType>(systemSlug, "abilities", list);

export const saveSkills = (systemSlug: string, list: SkillListInput) =>
  saveList<SkillType>(systemSlug, "skills", list);
