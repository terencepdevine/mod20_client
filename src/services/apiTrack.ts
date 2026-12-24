import { TrackInput, TrackType } from "@mod20/types";
import { deleteItem, getItem, getList, saveItem } from "./apiClient";

const tracks = (systemSlug: string, trackSlug?: string) => `/systems/${systemSlug}/tracks${trackSlug ? `/${trackSlug}` : ""}`;

export const getTracks = (systemSlug: string): Promise<TrackType[]> => getList(tracks(systemSlug), "Failed getting tracks");

export const getTrack = (systemSlug: string, trackSlug: string): Promise<TrackType> =>
  getItem(tracks(systemSlug, trackSlug), "Failed getting track");

export const createTrack = (systemSlug: string, track: TrackInput): Promise<TrackType> =>
  saveItem("POST", tracks(systemSlug), track, "Failed creating track");

/** Updates the fields sent; sent thresholds replace the track's */
export const updateTrack = (systemSlug: string, trackSlug: string, track: Partial<TrackInput>): Promise<TrackType> =>
  saveItem("PATCH", tracks(systemSlug, trackSlug), track, "Failed saving track");

export const deleteTrack = (systemSlug: string, trackSlug: string): Promise<void> =>
  deleteItem(tracks(systemSlug, trackSlug), "Failed deleting track");
