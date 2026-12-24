import { PowerSystemInput, PowerSystemType } from "@mod20/types";
import { deleteItem, getItem, getList, saveItem } from "./apiClient";

const powerSystems = (systemSlug: string) => `/systems/${systemSlug}/power-systems`;

/** A game system's power systems, in display order */
export const getPowerSystems = (systemSlug: string): Promise<PowerSystemType[]> =>
  getList(powerSystems(systemSlug), "Failed getting power systems");

export const getPowerSystem = (systemSlug: string, powerSystemSlug: string): Promise<PowerSystemType> =>
  getItem(`${powerSystems(systemSlug)}/${powerSystemSlug}`, `Failed getting power system ${powerSystemSlug}`);

export const createPowerSystem = (systemSlug: string, powerSystem: PowerSystemInput): Promise<PowerSystemType> =>
  saveItem("POST", powerSystems(systemSlug), powerSystem, "Failed creating power system");

export const updatePowerSystem = (systemSlug: string, powerSystemSlug: string, powerSystem: PowerSystemInput): Promise<PowerSystemType> =>
  saveItem("PATCH", `${powerSystems(systemSlug)}/${powerSystemSlug}`, powerSystem, `Failed updating power system ${powerSystemSlug}`);

export const deletePowerSystem = (systemSlug: string, powerSystemSlug: string): Promise<void> =>
  deleteItem(`${powerSystems(systemSlug)}/${powerSystemSlug}`, `Failed deleting power system ${powerSystemSlug}`);
