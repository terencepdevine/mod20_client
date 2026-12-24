import { PowerInput, PowerType } from "@mod20/types";
import { deleteItem, getItem, getList, saveItem } from "./apiClient";

const powers = (systemSlug: string) => `/systems/${systemSlug}/powers`;

/** A game system's powers, by tier then name */
export const getPowers = (systemSlug: string): Promise<PowerType[]> => getList(powers(systemSlug), "Failed getting powers");

export const getPower = (systemSlug: string, powerSlug: string): Promise<PowerType> =>
  getItem(`${powers(systemSlug)}/${powerSlug}`, `Failed getting power ${powerSlug}`);

export const createPower = (systemSlug: string, power: PowerInput): Promise<PowerType> =>
  saveItem("POST", powers(systemSlug), power, "Failed creating power");

export const updatePower = (systemSlug: string, powerSlug: string, power: PowerInput): Promise<PowerType> =>
  saveItem("PATCH", `${powers(systemSlug)}/${powerSlug}`, power, `Failed updating power ${powerSlug}`);

export const deletePower = (systemSlug: string, powerSlug: string): Promise<void> =>
  deleteItem(`${powers(systemSlug)}/${powerSlug}`, `Failed deleting power ${powerSlug}`);
