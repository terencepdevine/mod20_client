import { EquipmentInput, EquipmentKind, EquipmentType } from "@mod20/types";
import { deleteItem, getItem, getList, saveItem } from "./apiClient";

const equipment = (systemSlug: string) => `/systems/${systemSlug}/equipment`;

/** A system's items, sorted by name; only one type's with `type` */
export const getEquipmentList = (systemSlug: string, type?: EquipmentKind): Promise<EquipmentType[]> =>
  getList(`${equipment(systemSlug)}${type ? `?type=${type}` : ""}`, "Failed getting equipment");

export const getEquipment = (systemSlug: string, equipmentSlug: string): Promise<EquipmentType> =>
  getItem(`${equipment(systemSlug)}/${equipmentSlug}`, `Failed getting item ${equipmentSlug}`);

export const createEquipment = (systemSlug: string, item: EquipmentInput): Promise<EquipmentType> =>
  saveItem("POST", equipment(systemSlug), item, "Failed creating item");

export const updateEquipment = (systemSlug: string, equipmentSlug: string, item: EquipmentInput): Promise<EquipmentType> =>
  saveItem("PATCH", `${equipment(systemSlug)}/${equipmentSlug}`, item, `Failed updating item ${equipmentSlug}`);

export const deleteEquipment = (systemSlug: string, equipmentSlug: string): Promise<void> =>
  deleteItem(`${equipment(systemSlug)}/${equipmentSlug}`, `Failed deleting item ${equipmentSlug}`);
