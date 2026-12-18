import { EquipmentInput, EquipmentKind, EquipmentType } from "@mod20/types";
import { getAuthHeaders } from "../utils/fetchWithAuth";

const API_URL = "http://127.0.0.1:3000/api/v1";

const equipmentUrl = (systemSlug: string) => `${API_URL}/systems/${systemSlug}/equipment`;

// The API's error message, or a fallback
const errorMessage = async (res: Response, fallback: string): Promise<string> => {
  const body = await res.json().catch(() => ({}));
  return body.message || `${fallback} (${res.status})`;
};

/**
 * A system's items, sorted by name; only one type's with `type`
 */
export async function getEquipmentList(
  systemSlug: string,
  type?: EquipmentKind,
): Promise<EquipmentType[]> {
  const query = type ? `?type=${type}` : "";
  const res = await fetch(`${equipmentUrl(systemSlug)}${query}`);
  if (!res.ok) throw new Error(await errorMessage(res, "Failed getting equipment"));

  const { data }: { data: { equipment: EquipmentType[] } } = await res.json();
  return data.equipment;
}

export async function getEquipment(systemSlug: string, equipmentSlug: string): Promise<EquipmentType> {
  const res = await fetch(`${equipmentUrl(systemSlug)}/${equipmentSlug}`);
  if (!res.ok) throw new Error(await errorMessage(res, `Failed getting item ${equipmentSlug}`));

  const { data }: { data: { item: EquipmentType } } = await res.json();
  return data.item;
}

export async function createEquipment(systemSlug: string, item: EquipmentInput): Promise<EquipmentType> {
  const res = await fetch(equipmentUrl(systemSlug), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(item),
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed creating item"));

  const { data }: { data: { item: EquipmentType } } = await res.json();
  return data.item;
}

export async function updateEquipment(
  systemSlug: string,
  equipmentSlug: string,
  item: EquipmentInput,
): Promise<EquipmentType> {
  const res = await fetch(`${equipmentUrl(systemSlug)}/${equipmentSlug}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(item),
  });
  if (!res.ok) throw new Error(await errorMessage(res, `Failed updating item ${equipmentSlug}`));

  const { data }: { data: { item: EquipmentType } } = await res.json();
  return data.item;
}

export async function deleteEquipment(systemSlug: string, equipmentSlug: string): Promise<void> {
  const res = await fetch(`${equipmentUrl(systemSlug)}/${equipmentSlug}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error(await errorMessage(res, `Failed deleting item ${equipmentSlug}`));
}
