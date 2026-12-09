import {
  SystemListInput,
  SystemListItemType,
  SystemListKind,
} from "@mod20/types";
import { getAuthHeaders } from "../utils/fetchWithAuth";

const API_URL = "http://127.0.0.1:3000/api/v1";

const listUrl = (systemSlug: string, kind: SystemListKind) =>
  `${API_URL}/systems/${systemSlug}/lists/${kind}`;

export async function getSystemList(
  systemSlug: string,
  kind: SystemListKind,
): Promise<SystemListItemType[]> {
  const res = await fetch(listUrl(systemSlug, kind));
  if (!res.ok) throw new Error(`Failed getting ${kind} for ${systemSlug}`);

  const { data }: { data: { items: SystemListItemType[] } } = await res.json();
  return data.items;
}

/**
 * Saves a whole list: items with an id are updated, items without one are
 * created, and items left out are deleted. Order follows the array.
 */
export async function saveSystemList(
  systemSlug: string,
  kind: SystemListKind,
  list: SystemListInput,
): Promise<SystemListItemType[]> {
  const res = await fetch(listUrl(systemSlug, kind), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(list),
  });

  if (!res.ok) {
    const errorData = await res
      .json()
      .catch(() => ({ message: res.statusText }));
    throw new Error(errorData.message || `Failed saving ${kind}`);
  }

  const { data }: { data: { items: SystemListItemType[] } } = await res.json();
  return data.items;
}
