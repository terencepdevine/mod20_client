import { BackgroundInput, BackgroundListSummary, BackgroundSortField, BackgroundType } from "@mod20/types";
import { deleteItem, getItem, getList, ListFilters, saveItem, withQuery } from "./apiClient";

const backgrounds = (systemSlug: string) => `/systems/${systemSlug}/backgrounds`;

export type BackgroundListQuery = ListFilters<BackgroundSortField>;

/** A system's backgrounds as summaries, sorted by name */
export const getBackgrounds = (systemSlug: string, query: BackgroundListQuery = {}): Promise<BackgroundListSummary[]> =>
  getList(withQuery(backgrounds(systemSlug), query), "Failed getting backgrounds");

/** One background, with its features */
export const getBackground = (systemSlug: string, backgroundSlug: string): Promise<BackgroundType> =>
  getItem(`${backgrounds(systemSlug)}/${backgroundSlug}`, `Failed getting background ${backgroundSlug}`);

export const createBackground = (systemSlug: string, background: BackgroundInput): Promise<BackgroundType> =>
  saveItem("POST", backgrounds(systemSlug), background, "Failed creating background");

export const updateBackground = (systemSlug: string, backgroundSlug: string, background: BackgroundInput): Promise<BackgroundType> =>
  saveItem("PATCH", `${backgrounds(systemSlug)}/${backgroundSlug}`, background, `Failed updating background ${backgroundSlug}`);

export const deleteBackground = (systemSlug: string, backgroundSlug: string): Promise<void> =>
  deleteItem(`${backgrounds(systemSlug)}/${backgroundSlug}`, `Failed deleting background ${backgroundSlug}`);
