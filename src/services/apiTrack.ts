import { TrackInput, TrackType } from "@mod20/types";
import { getAuthHeaders } from "../utils/fetchWithAuth";

const API_URL = "http://127.0.0.1:3000/api/v1";

const tracksUrl = (systemSlug: string, trackSlug?: string) =>
  `${API_URL}/systems/${systemSlug}/tracks${trackSlug ? `/${trackSlug}` : ""}`;

// The API's message (e.g. a validation error), or a fallback
const errorMessage = async (res: Response, fallback: string) => {
  const body = await res.json().catch(() => null);
  return body?.message || res.statusText || fallback;
};

export async function getTracks(systemSlug: string): Promise<TrackType[]> {
  const res = await fetch(tracksUrl(systemSlug));
  if (!res.ok) throw new Error(await errorMessage(res, "Failed getting tracks"));

  const { data }: { data: { items: TrackType[] } } = await res.json();
  return data.items;
}

export async function getTrack(
  systemSlug: string,
  trackSlug: string,
): Promise<TrackType> {
  const res = await fetch(tracksUrl(systemSlug, trackSlug));
  if (!res.ok) throw new Error(await errorMessage(res, "Failed getting track"));

  const { data }: { data: TrackType } = await res.json();
  return data;
}

export async function createTrack(
  systemSlug: string,
  track: TrackInput,
): Promise<TrackType> {
  const res = await fetch(tracksUrl(systemSlug), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(track),
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed creating track"));

  const { data }: { data: TrackType } = await res.json();
  return data;
}

/**
 * Updates the fields sent; sent thresholds replace the track's
 */
export async function updateTrack(
  systemSlug: string,
  trackSlug: string,
  track: Partial<TrackInput>,
): Promise<TrackType> {
  const res = await fetch(tracksUrl(systemSlug, trackSlug), {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(track),
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed saving track"));

  const { data }: { data: TrackType } = await res.json();
  return data;
}

export async function deleteTrack(
  systemSlug: string,
  trackSlug: string,
): Promise<void> {
  const res = await fetch(tracksUrl(systemSlug, trackSlug), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed deleting track"));
}
