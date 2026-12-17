import { FeatureOrderInput, FeatureType } from "@mod20/types";
import { getAuthHeaders } from "../utils/fetchWithAuth";

const API_URL = "http://127.0.0.1:3000/api/v1";

/**
 * Get all features for a specific role
 */
export async function getFeatures(
  systemSlug: string,
  roleSlug: string
): Promise<FeatureType[]> {
  const res = await fetch(
    `${API_URL}/systems/${systemSlug}/roles/${roleSlug}/features`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "Failed to fetch features");
  }

  const data = await res.json();
  return data.data.features;
}

/**
 * Create a new feature for a role
 */
export async function createFeature(
  systemSlug: string,
  roleSlug: string,
  featureData: Partial<FeatureType>
): Promise<FeatureType> {
  const res = await fetch(
    `${API_URL}/systems/${systemSlug}/roles/${roleSlug}/features`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(featureData),
    }
  );

  if (!res.ok) {
    let errorMessage = `Failed to create feature (${res.status})`;
    try {
      const error = await res.json();
      errorMessage = error.message || errorMessage;
    } catch {
      errorMessage = res.statusText || errorMessage;
    }
    throw new Error(errorMessage);
  }

  const data = await res.json();
  return data.data.feature;
}

/**
 * Update a feature
 */
export async function updateFeature(
  systemSlug: string,
  roleSlug: string,
  featureId: string,
  featureData: Partial<FeatureType>
): Promise<FeatureType> {
  const res = await fetch(
    `${API_URL}/systems/${systemSlug}/roles/${roleSlug}/features/${featureId}`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify(featureData),
    }
  );

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "Failed to update feature");
  }

  const data = await res.json();
  return data.data.feature;
}

/**
 * Delete a feature
 */
export async function deleteFeature(
  systemSlug: string,
  roleSlug: string,
  featureId: string
): Promise<void> {
  const res = await fetch(
    `${API_URL}/systems/${systemSlug}/roles/${roleSlug}/features/${featureId}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    }
  );

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "Failed to delete feature");
  }
}

/**
 * Save the level and order of several features of a role in one go
 * (e.g. after dragging a feature within its level)
 */
export async function reorderFeatures(
  systemSlug: string,
  roleSlug: string,
  moves: FeatureOrderInput[]
): Promise<FeatureType[]> {
  const res = await fetch(
    `${API_URL}/systems/${systemSlug}/roles/${roleSlug}/features/order`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify(moves),
    }
  );

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.message || "Failed to reorder features");
  }

  const data = await res.json();
  return data.data.features;
}
