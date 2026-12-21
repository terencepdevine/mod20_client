import { FeatureInput, FeatureOrderInput, FeatureType } from "@mod20/types";
import { getAuthHeaders } from "../utils/fetchWithAuth";

const API_URL = "http://127.0.0.1:3000/api/v1";

/**
 * Whose features: a role or one of its subroles (gained at a level), or a
 * feat or background (no levels)
 */
export type FeatureOwnerPath =
  | { systemSlug: string; roleSlug: string; subroleSlug?: string }
  | { systemSlug: string; featSlug: string }
  | { systemSlug: string; backgroundSlug: string };

/** Whether the owner's features are gained at a level (a role's or subrole's) */
export const isLevelledOwner = (owner: FeatureOwnerPath): boolean => "roleSlug" in owner;

const featuresUrl = (owner: FeatureOwnerPath) =>
  "featSlug" in owner
    ? `${API_URL}/systems/${owner.systemSlug}/feats/${owner.featSlug}/features`
    : "backgroundSlug" in owner
    ? `${API_URL}/systems/${owner.systemSlug}/backgrounds/${owner.backgroundSlug}/features`
    : `${API_URL}/systems/${owner.systemSlug}/roles/${owner.roleSlug}${
        owner.subroleSlug ? `/subroles/${owner.subroleSlug}` : ""
      }/features`;

// The API's error message, or a fallback
const errorMessage = async (res: Response, fallback: string): Promise<string> => {
  const body = await res.json().catch(() => ({}));
  return body.message || `${fallback} (${res.status})`;
};

/**
 * Get all features of a role, subrole or feat
 */
export async function getFeatures(owner: FeatureOwnerPath): Promise<FeatureType[]> {
  const res = await fetch(featuresUrl(owner), { method: "GET", headers: getAuthHeaders() });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to fetch features"));

  const data = await res.json();
  return data.data.features;
}

/**
 * Create a feature for a role, subrole or feat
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
 * Save the level and order of several features in one go (e.g. after
 * dragging a feature within its level). A feat's features only have an order.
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
