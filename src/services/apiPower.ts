import { PowerInput, PowerListFilters, PowerListResponse, PowerSortField, PowerType } from "@mod20/types";
import { deleteItem, getItem, getListResponse, ListFilters, saveItem, withQuery } from "./apiClient";
import { PowerList, resolvePowerList } from "../utils/powerList";

const powers = (systemSlug: string) => `/systems/${systemSlug}/powers`;

export type PowerListQuery = ListFilters<PowerSortField, PowerListFilters>;

/** A game system's powers as rows, by tier then name, narrowed by the query */
export const getPowers = async (systemSlug: string, query: PowerListQuery = {}): Promise<PowerList> =>
  resolvePowerList(await getListResponse<PowerListResponse>(withQuery(powers(systemSlug), query), "Failed getting powers"));

export const getPower = (systemSlug: string, powerSlug: string): Promise<PowerType> =>
  getItem(`${powers(systemSlug)}/${powerSlug}`, `Failed getting power ${powerSlug}`);

export const createPower = (systemSlug: string, power: PowerInput): Promise<PowerType> =>
  saveItem("POST", powers(systemSlug), power, "Failed creating power");

export const updatePower = (systemSlug: string, powerSlug: string, power: PowerInput): Promise<PowerType> =>
  saveItem("PATCH", `${powers(systemSlug)}/${powerSlug}`, power, `Failed updating power ${powerSlug}`);

export const deletePower = (systemSlug: string, powerSlug: string): Promise<void> =>
  deleteItem(`${powers(systemSlug)}/${powerSlug}`, `Failed deleting power ${powerSlug}`);
