import { useQuery } from "@tanstack/react-query";
import { backgroundsQuery } from "../loaders/backgroundLoader";
import { BackgroundListQuery } from "../services/apiBackground";

/**
 * A system's backgrounds as summaries, sorted by name, for a search (every
 * background without one)
 */
export const useBackgrounds = (systemSlug: string, query: BackgroundListQuery = {}) =>
  useQuery(backgroundsQuery(systemSlug, query));
