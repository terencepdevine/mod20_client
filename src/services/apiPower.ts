import { PowerInput, PowerType } from "@mod20/types";
import { getAuthHeaders } from "../utils/fetchWithAuth";

const API_URL = "http://127.0.0.1:3000/api/v1";

const powersUrl = (systemSlug: string) => `${API_URL}/systems/${systemSlug}/powers`;

// The API's error message, or a fallback
const errorMessage = async (res: Response, fallback: string): Promise<string> => {
  const body = await res.json().catch(() => ({}));
  return body.message || `${fallback} (${res.status})`;
};

/**
 * A game system's powers, by tier then name
 */
export async function getPowers(systemSlug: string): Promise<PowerType[]> {
  const res = await fetch(powersUrl(systemSlug));
  if (!res.ok) throw new Error(await errorMessage(res, "Failed getting powers"));

  const { data }: { data: { powers: PowerType[] } } = await res.json();
  return data.powers;
}

/**
 * One power
 */
export async function getPower(systemSlug: string, powerSlug: string): Promise<PowerType> {
  const res = await fetch(`${powersUrl(systemSlug)}/${powerSlug}`);
  if (!res.ok) throw new Error(await errorMessage(res, `Failed getting power ${powerSlug}`));

  const { data }: { data: { power: PowerType } } = await res.json();
  return data.power;
}

export async function createPower(systemSlug: string, power: PowerInput): Promise<PowerType> {
  const res = await fetch(powersUrl(systemSlug), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(power),
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed creating power"));

  const { data }: { data: { power: PowerType } } = await res.json();
  return data.power;
}

export async function updatePower(systemSlug: string, powerSlug: string, power: PowerInput): Promise<PowerType> {
  const res = await fetch(`${powersUrl(systemSlug)}/${powerSlug}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(power),
  });
  if (!res.ok) throw new Error(await errorMessage(res, `Failed updating power ${powerSlug}`));

  const { data }: { data: { power: PowerType } } = await res.json();
  return data.power;
}

export async function deletePower(systemSlug: string, powerSlug: string): Promise<void> {
  const res = await fetch(`${powersUrl(systemSlug)}/${powerSlug}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error(await errorMessage(res, `Failed deleting power ${powerSlug}`));
}
