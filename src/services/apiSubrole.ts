import { SubroleInput, SubroleListSummary, SubroleSortField, SubroleType } from "@mod20/types";
import { deleteItem, getItem, getList, ListFilters, saveItem, withQuery } from "./apiClient";

const subroles = (systemSlug: string, roleSlug: string) => `/systems/${systemSlug}/roles/${roleSlug}/subroles`;

export type SubroleListQuery = ListFilters<SubroleSortField>;

/** A role's subroles as summaries, by name, with the power systems they add */
export const getSubroles = (systemSlug: string, roleSlug: string, query: SubroleListQuery = {}): Promise<SubroleListSummary[]> =>
  getList(withQuery(subroles(systemSlug, roleSlug), query), `Failed getting the subroles of ${roleSlug}`);

/** One subrole, with its features and its role's summary (columns, subrole level) */
export const getSubrole = (systemSlug: string, roleSlug: string, subroleSlug: string): Promise<SubroleType> =>
  getItem(`${subroles(systemSlug, roleSlug)}/${subroleSlug}`, `Failed getting subrole ${subroleSlug}`);

export const createSubrole = (systemSlug: string, roleSlug: string, subrole: SubroleInput): Promise<SubroleType> =>
  saveItem("POST", subroles(systemSlug, roleSlug), subrole, "Failed creating subrole");

export const updateSubrole = (systemSlug: string, roleSlug: string, subroleSlug: string, subrole: Partial<SubroleInput>): Promise<SubroleType> =>
  saveItem("PATCH", `${subroles(systemSlug, roleSlug)}/${subroleSlug}`, subrole, `Failed updating subrole ${subroleSlug}`);

export const deleteSubrole = (systemSlug: string, roleSlug: string, subroleSlug: string): Promise<void> =>
  deleteItem(`${subroles(systemSlug, roleSlug)}/${subroleSlug}`, `Failed deleting subrole ${subroleSlug}`);
