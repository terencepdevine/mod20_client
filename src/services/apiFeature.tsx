import { FeatureInput, FeatureOrderInput, FeatureType } from "@mod20/types";
import { getAuthHeaders } from "../utils/fetchWithAuth";

const API_URL = "http://127.0.0.1:3000/api/v1";

/**
 * Whose features: a role, or one of its subroles
 */
export interface FeatureOwnerPath {
  systemSlug: string;
  roleSlug: string;
  subroleSlug?: string;
}

const featuresUrl = ({ systemSlug, roleSlug, subroleSlug }: FeatureOwnerPath) =>
  `${API_URL}/systems/${systemSlug}/roles/${roleSlug}${
    subroleSlug ? `/subroles/${subroleSlug}` : ""
  }/features`;

// The API's error message, or a fallback
const errorMessage = async (res: Response, fallback: string): Promise<string> => {
  const body = await res.json().catch(() => ({}));
  return body.message || `${fallback} (${res.status})`;
};

/**
 * Get all features of a role or subrole
 */
export async function getFeatures(owner: FeatureOwnerPath): Promise<FeatureType[]> {
  const res = await fetch(featuresUrl(owner), { method: "GET", headers: getAuthHeaders() });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to fetch features"));

  const data = await res.json();
  return data.data.features;
}

/**
 * Create a feature for a role or subrole
 */
export async function createFeature(
  owner: FeatureOwnerPath,
  featureData: FeatureInput,
): Promise<FeatureType> {
  const res = await fetch(featuresUrl(owner), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(featureData),
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to create feature"));

  const data = await res.json();
  return data.data.feature;
}

/**
 * Update a feature
 */
export async function updateFeature(
  owner: FeatureOwnerPath,
  featureId: string,
  featureData: FeatureInput,
): Promise<FeatureType> {
  const res = await fetch(`${featuresUrl(owner)}/${featureId}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(featureData),
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to update feature"));

  const data = await res.json();
  return data.data.feature;
}

/**
 * Delete a feature
 */
export async function deleteFeature(owner: FeatureOwnerPath, featureId: string): Promise<void> {
  const res = await fetch(`${featuresUrl(owner)}/${featureId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to delete feature"));
}

/**
 * Save the level and order of several features of a role or subrole in one
 * go (e.g. after dragging a feature within its level)
 */
export async function reorderFeatures(
  owner: FeatureOwnerPath,
  moves: FeatureOrderInput[],
): Promise<FeatureType[]> {
  const res = await fetch(`${featuresUrl(owner)}/order`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(moves),
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to reorder features"));

  const data = await res.json();
  return data.data.features;
}
