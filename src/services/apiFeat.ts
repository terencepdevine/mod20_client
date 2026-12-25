import { FeatInput, FeatListFilters, FeatListSummary, FeatSortField, FeatType } from "@mod20/types";
import { deleteItem, getItem, getList, ListFilters, saveItem, withQuery } from "./apiClient";

const feats = (systemSlug: string) => `/systems/${systemSlug}/feats`;

export type FeatListQuery = ListFilters<FeatSortField, FeatListFilters>;

/** A system's feats as summaries, sorted by name; one category's with `category` */
export const getFeats = (systemSlug: string, query: FeatListQuery = {}): Promise<FeatListSummary[]> =>
  getList(withQuery(feats(systemSlug), query), "Failed getting feats");

/** One feat, with its features */
export const getFeat = (systemSlug: string, featSlug: string): Promise<FeatType> =>
  getItem(`${feats(systemSlug)}/${featSlug}`, `Failed getting feat ${featSlug}`);

export const createFeat = (systemSlug: string, feat: FeatInput): Promise<FeatType> =>
  saveItem("POST", feats(systemSlug), feat, "Failed creating feat");

export const updateFeat = (systemSlug: string, featSlug: string, feat: FeatInput): Promise<FeatType> =>
  saveItem("PATCH", `${feats(systemSlug)}/${featSlug}`, feat, `Failed updating feat ${featSlug}`);

export const deleteFeat = (systemSlug: string, featSlug: string): Promise<void> =>
  deleteItem(`${feats(systemSlug)}/${featSlug}`, `Failed deleting feat ${featSlug}`);
