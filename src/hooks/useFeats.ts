import { useQuery } from "@tanstack/react-query";
import { featsQuery } from "../loaders/featLoader";

/**
 * Every feat of a system, sorted by name
 */
export const useFeats = (systemSlug: string) => useQuery(featsQuery(systemSlug));
