import { useQuery } from "@tanstack/react-query";
import { racesQuery } from "../loaders/racesLoader";
import { RaceListQuery } from "../services/apiSystem";

/** A system's races as summaries, by name, for a search (every race without one) */
export const useRaces = (systemSlug: string, query: RaceListQuery = {}) => useQuery(racesQuery(systemSlug, query));
