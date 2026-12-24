import { FeatureInput, FeatureOrderInput, FeatureType } from "@mod20/types";
import { deleteItem, getList, saveItem, saveList } from "./apiClient";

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

const features = (owner: FeatureOwnerPath) =>
  "featSlug" in owner
    ? `/systems/${owner.systemSlug}/feats/${owner.featSlug}/features`
    : "backgroundSlug" in owner
      ? `/systems/${owner.systemSlug}/backgrounds/${owner.backgroundSlug}/features`
      : `/systems/${owner.systemSlug}/roles/${owner.roleSlug}${owner.subroleSlug ? `/subroles/${owner.subroleSlug}` : ""}/features`;

/** All features of a role, subrole, feat or background */
export const getFeatures = (owner: FeatureOwnerPath): Promise<FeatureType[]> => getList(features(owner), "Failed to fetch features");

export const createFeature = (owner: FeatureOwnerPath, featureData: FeatureInput): Promise<FeatureType> =>
  saveItem("POST", features(owner), featureData, "Failed to create feature");

export const updateFeature = (owner: FeatureOwnerPath, featureId: string, featureData: FeatureInput): Promise<FeatureType> =>
  saveItem("PATCH", `${features(owner)}/${featureId}`, featureData, "Failed to update feature");

export const deleteFeature = (owner: FeatureOwnerPath, featureId: string): Promise<void> =>
  deleteItem(`${features(owner)}/${featureId}`, "Failed to delete feature");

/**
 * Save the level and order of several features in one go (e.g. after
 * dragging a feature within its level). A feat's features only have an order.
 */
export const reorderFeatures = (owner: FeatureOwnerPath, moves: FeatureOrderInput[]): Promise<FeatureType[]> =>
  saveList("PATCH", `${features(owner)}/order`, moves, "Failed to reorder features");
