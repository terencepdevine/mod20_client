import { BackgroundInput, BackgroundType } from "@mod20/types";
import { getAuthHeaders } from "../utils/fetchWithAuth";

const API_URL = "http://127.0.0.1:3000/api/v1";

const backgroundsUrl = (systemSlug: string) => `${API_URL}/systems/${systemSlug}/backgrounds`;

// The API's error message, or a fallback
const errorMessage = async (res: Response, fallback: string): Promise<string> => {
  const body = await res.json().catch(() => ({}));
  return body.message || `${fallback} (${res.status})`;
};

/**
 * A system's backgrounds, sorted by name
 */
export async function getBackgrounds(systemSlug: string): Promise<BackgroundType[]> {
  const res = await fetch(backgroundsUrl(systemSlug));
  if (!res.ok) throw new Error(await errorMessage(res, "Failed getting backgrounds"));

  const { data }: { data: { backgrounds: BackgroundType[] } } = await res.json();
  return data.backgrounds;
}

/**
 * One background, with its features
 */
export async function getBackground(systemSlug: string, backgroundSlug: string): Promise<BackgroundType> {
  const res = await fetch(`${backgroundsUrl(systemSlug)}/${backgroundSlug}`);
  if (!res.ok) throw new Error(await errorMessage(res, `Failed getting background ${backgroundSlug}`));

  const { data }: { data: { background: BackgroundType } } = await res.json();
  return data.background;
}

export async function createBackground(systemSlug: string, background: BackgroundInput): Promise<BackgroundType> {
  const res = await fetch(backgroundsUrl(systemSlug), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(background),
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed creating background"));

  const { data }: { data: { background: BackgroundType } } = await res.json();
  return data.background;
}

export async function updateBackground(systemSlug: string, backgroundSlug: string, background: BackgroundInput): Promise<BackgroundType> {
  const res = await fetch(`${backgroundsUrl(systemSlug)}/${backgroundSlug}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(background),
  });
  if (!res.ok) throw new Error(await errorMessage(res, `Failed updating background ${backgroundSlug}`));

  const { data }: { data: { background: BackgroundType } } = await res.json();
  return data.background;
}

export async function deleteBackground(systemSlug: string, backgroundSlug: string): Promise<void> {
  const res = await fetch(`${backgroundsUrl(systemSlug)}/${backgroundSlug}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error(await errorMessage(res, `Failed deleting background ${backgroundSlug}`));
}
