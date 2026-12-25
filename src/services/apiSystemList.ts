import { SystemListInput, SystemListItemType, SystemListKind, SystemListsByKind } from "@mod20/types";
import { getItem, getList, saveList } from "./apiClient";

const list = (systemSlug: string, kind: SystemListKind) => `/systems/${systemSlug}/lists/${kind}`;

export const getSystemList = (systemSlug: string, kind: SystemListKind): Promise<SystemListItemType[]> =>
  getList(list(systemSlug, kind), `Failed getting ${kind}`);

/** Several lists in one request, keyed by kind */
export const getSystemLists = <K extends SystemListKind>(systemSlug: string, kinds: readonly K[]): Promise<SystemListsByKind<K>> =>
  getItem(`/systems/${systemSlug}/lists?kinds=${kinds.join(",")}`, "Failed getting the system's lists");

/**
 * Saves a whole list: items with an id are updated, items without one are
 * created, and items left out are deleted. Order follows the array.
 */
export const saveSystemList = (systemSlug: string, kind: SystemListKind, items: SystemListInput): Promise<SystemListItemType[]> =>
  saveList("PUT", list(systemSlug, kind), items, `Failed saving ${kind}`);
