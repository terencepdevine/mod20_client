import {
  ImageType,
  RaceInput,
  RaceListSummary,
  RaceSortField,
  RaceType,
  RoleInput,
  RoleListSummary,
  RoleSortField,
  RoleType,
  SystemListSummary,
  SystemNavigationType,
  SystemSortField,
  SystemType,
} from "@mod20/types";
import { deleteItem, getItem, getList, ListFilters, saveItem, withQuery } from "./apiClient";
import { SystemSaveData } from "../types/adminTypes";

export const getSystem = (systemSlug: string): Promise<SystemType> =>
  getItem(`/systems/${systemSlug}`, `Failed getting system ${systemSlug}`);

export type SystemListQuery = ListFilters<SystemSortField>;

/** Every system as a summary (name, slug, excerpt, thumbnail), by name */
export const getSystems = (query: SystemListQuery = {}): Promise<SystemListSummary[]> =>
  getList(withQuery("/systems", query), "Failed getting systems");

export const createEditSystem = (systemData: SystemSaveData, systemSlug?: string): Promise<SystemType> =>
  systemSlug
    ? saveItem("PATCH", `/systems/${systemSlug}`, systemData, "Failed updating the system")
    : saveItem("POST", "/systems", systemData, "Failed creating the system");

export const deleteSystem = (systemSlug: string): Promise<void> =>
  deleteItem(`/systems/${systemSlug}`, `Failed deleting system ${systemSlug}`);

export const getNavigation = (systemSlug: string): Promise<SystemNavigationType> =>
  getItem(`/systems/${systemSlug}/navigation`, `Failed getting the navigation of ${systemSlug}`);

export type RoleListQuery = ListFilters<RoleSortField>;

/** A system's roles as summaries, by name */
export const getRoles = (systemSlug: string, query: RoleListQuery = {}): Promise<RoleListSummary[]> =>
  getList(withQuery(`/systems/${systemSlug}/roles`, query), "Failed getting roles");

export const getRole = (systemSlug: string, sectionSlug: string): Promise<RoleType> =>
  getItem(`/systems/${systemSlug}/roles/${sectionSlug}`, `Failed getting role ${sectionSlug}`);

export const createRole = (systemSlug: string, roleData: RoleInput): Promise<RoleType> =>
  saveItem("POST", `/systems/${systemSlug}/roles`, roleData, "Failed creating the role");

export const updateRole = (systemSlug: string, sectionSlug: string, roleData: Partial<RoleInput>): Promise<RoleType> =>
  saveItem("PATCH", `/systems/${systemSlug}/roles/${sectionSlug}`, roleData, `Failed updating role ${sectionSlug}`);

export const deleteRole = (systemSlug: string, sectionSlug: string): Promise<void> =>
  deleteItem(`/systems/${systemSlug}/roles/${sectionSlug}`, `Failed deleting role ${sectionSlug}`);

export type RaceListQuery = ListFilters<RaceSortField>;

/** A system's races as summaries, by name */
export const getRaces = (systemSlug: string, query: RaceListQuery = {}): Promise<RaceListSummary[]> =>
  getList(withQuery(`/systems/${systemSlug}/races`, query), "Failed getting races");

export const getRace = (systemSlug: string, sectionSlug: string): Promise<RaceType> =>
  getItem(`/systems/${systemSlug}/races/${sectionSlug}`, `Failed getting race ${sectionSlug}`);

// The API derives the slug from the name
export const createRace = (systemSlug: string, raceData: RaceInput): Promise<RaceType> =>
  saveItem("POST", `/systems/${systemSlug}/races`, raceData, "Failed creating the race");

export const updateRace = (systemSlug: string, sectionSlug: string, raceData: Partial<RaceInput>): Promise<RaceType> =>
  saveItem("PATCH", `/systems/${systemSlug}/races/${sectionSlug}`, raceData, `Failed updating race ${sectionSlug}`);

// Refused while it has subraces: the message says which
export const deleteRace = (systemSlug: string, sectionSlug: string): Promise<void> =>
  deleteItem(`/systems/${systemSlug}/races/${sectionSlug}`, `Failed deleting race ${sectionSlug}`);

// Media library: a system's images
export const getImages = (systemId: string): Promise<ImageType[]> =>
  getList(`/images?systemId=${encodeURIComponent(systemId)}`, "Failed getting the media library");

export const getImage = (imageId: string): Promise<ImageType> => getItem(`/images/${imageId}`, `Failed getting image ${imageId}`);

export const uploadImage = (formData: FormData): Promise<ImageType> => saveItem("POST", "/images", formData, "Failed uploading image");

export const updateImage = (imageId: string, imageData: Partial<ImageType>): Promise<ImageType> =>
  saveItem("PATCH", `/images/${imageId}`, imageData, "Failed updating image");

// Refused while anything uses it: the message says what
export const deleteImage = (imageId: string): Promise<void> => deleteItem(`/images/${imageId}`, "Failed deleting image");
