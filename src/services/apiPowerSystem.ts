import { PowerSystemInput, PowerSystemType } from "@mod20/types";
import { getAuthHeaders } from "../utils/fetchWithAuth";

const API_URL = "http://127.0.0.1:3000/api/v1";

const powerSystemsUrl = (systemSlug: string) => `${API_URL}/systems/${systemSlug}/power-systems`;

// The API's error message, or a fallback
const errorMessage = async (res: Response, fallback: string): Promise<string> => {
  const body = await res.json().catch(() => ({}));
  return body.message || `${fallback} (${res.status})`;
};

/**
 * A game system's power systems, in display order
 */
export async function getPowerSystems(systemSlug: string): Promise<PowerSystemType[]> {
  const res = await fetch(powerSystemsUrl(systemSlug));
  if (!res.ok) throw new Error(await errorMessage(res, "Failed getting power systems"));

  const { data }: { data: { powerSystems: PowerSystemType[] } } = await res.json();
  return data.powerSystems;
}

/**
 * One power system
 */
export async function getPowerSystem(systemSlug: string, powerSystemSlug: string): Promise<PowerSystemType> {
  const res = await fetch(`${powerSystemsUrl(systemSlug)}/${powerSystemSlug}`);
  if (!res.ok) throw new Error(await errorMessage(res, `Failed getting power system ${powerSystemSlug}`));

  const { data }: { data: { powerSystem: PowerSystemType } } = await res.json();
  return data.powerSystem;
}

export async function createPowerSystem(systemSlug: string, powerSystem: PowerSystemInput): Promise<PowerSystemType> {
  const res = await fetch(powerSystemsUrl(systemSlug), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(powerSystem),
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed creating power system"));

  const { data }: { data: { powerSystem: PowerSystemType } } = await res.json();
  return data.powerSystem;
}

export async function updatePowerSystem(systemSlug: string, powerSystemSlug: string, powerSystem: PowerSystemInput): Promise<PowerSystemType> {
  const res = await fetch(`${powerSystemsUrl(systemSlug)}/${powerSystemSlug}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(powerSystem),
  });
  if (!res.ok) throw new Error(await errorMessage(res, `Failed updating power system ${powerSystemSlug}`));

  const { data }: { data: { powerSystem: PowerSystemType } } = await res.json();
  return data.powerSystem;
}

export async function deletePowerSystem(systemSlug: string, powerSystemSlug: string): Promise<void> {
  const res = await fetch(`${powerSystemsUrl(systemSlug)}/${powerSystemSlug}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error(await errorMessage(res, `Failed deleting power system ${powerSystemSlug}`));
}
