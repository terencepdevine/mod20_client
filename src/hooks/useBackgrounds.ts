import { useQuery } from "@tanstack/react-query";
import { backgroundsQuery } from "../loaders/backgroundLoader";

/**
 * Every background of a system, sorted by name
 */
export const useBackgrounds = (systemSlug: string) => useQuery(backgroundsQuery(systemSlug));
