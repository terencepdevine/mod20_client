import { useQuery } from "@tanstack/react-query";
import { featsQuery } from "../loaders/featLoader";
import { FeatListQuery } from "../services/apiFeat";

/**
 * A system's feats as summaries, sorted by name, for a search and filters.
 * Without a query every feat: pickers share that one fetch.
 */
export const useFeats = (systemSlug: string, query: FeatListQuery = {}) => useQuery(featsQuery(systemSlug, query));
