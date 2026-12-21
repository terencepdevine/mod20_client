import { FeatInput, FeatType } from "@mod20/types";
import { getAuthHeaders } from "../utils/fetchWithAuth";

const API_URL = "http://127.0.0.1:3000/api/v1";

const featsUrl = (systemSlug: string) => `${API_URL}/systems/${systemSlug}/feats`;

// The API's error message, or a fallback
const errorMessage = async (res: Response, fallback: string): Promise<string> => {
  const body = await res.json().catch(() => ({}));
  return body.message || `${fallback} (${res.status})`;
};

/**
 * A system's feats, sorted by name
 */
export async function getFeats(systemSlug: string): Promise<FeatType[]> {
  const res = await fetch(featsUrl(systemSlug));
  if (!res.ok) throw new Error(await errorMessage(res, "Failed getting feats"));

  const { data }: { data: { feats: FeatType[] } } = await res.json();
  return data.feats;
}

/**
 * One feat, with its features
 */
export async function getFeat(systemSlug: string, featSlug: string): Promise<FeatType> {
  const res = await fetch(`${featsUrl(systemSlug)}/${featSlug}`);
  if (!res.ok) throw new Error(await errorMessage(res, `Failed getting feat ${featSlug}`));

  const { data }: { data: { feat: FeatType } } = await res.json();
  return data.feat;
}

export async function createFeat(systemSlug: string, feat: FeatInput): Promise<FeatType> {
  const res = await fetch(featsUrl(systemSlug), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(feat),
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed creating feat"));

  const { data }: { data: { feat: FeatType } } = await res.json();
  return data.feat;
}

export async function updateFeat(systemSlug: string, featSlug: string, feat: FeatInput): Promise<FeatType> {
  const res = await fetch(`${featsUrl(systemSlug)}/${featSlug}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(feat),
  });
  if (!res.ok) throw new Error(await errorMessage(res, `Failed updating feat ${featSlug}`));

  const { data }: { data: { feat: FeatType } } = await res.json();
  return data.feat;
}

export async function deleteFeat(systemSlug: string, featSlug: string): Promise<void> {
  const res = await fetch(`${featsUrl(systemSlug)}/${featSlug}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error(await errorMessage(res, `Failed deleting feat ${featSlug}`));
}
