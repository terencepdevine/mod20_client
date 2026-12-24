import { TraitInput, TraitType } from "@mod20/types";
import { deleteItem, getItem, getList, saveItem } from "./apiClient";

// Traits belong to a system and their slugs are only unique within it
const traits = (systemSlug: string) => `/systems/${systemSlug}/traits`;

export const getTraits = (systemSlug: string): Promise<TraitType[]> => getList(traits(systemSlug), "Failed getting traits");

export const getTrait = (systemSlug: string, traitSlug: string): Promise<TraitType> =>
  getItem(`${traits(systemSlug)}/${traitSlug}`, `Failed getting trait ${traitSlug}`);

export const createTrait = (systemSlug: string, newTrait: TraitInput): Promise<TraitType> =>
  saveItem("POST", traits(systemSlug), newTrait, "Failed to create trait");

export const updateTrait = (systemSlug: string, traitSlug: string, updatedTrait: Partial<TraitInput>): Promise<TraitType> =>
  saveItem("PATCH", `${traits(systemSlug)}/${traitSlug}`, updatedTrait, "Failed to update trait");

export const deleteTrait = (systemSlug: string, traitSlug: string): Promise<void> =>
  deleteItem(`${traits(systemSlug)}/${traitSlug}`, "Failed to delete trait");
