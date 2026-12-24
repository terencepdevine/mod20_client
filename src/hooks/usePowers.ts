import { useQuery } from "@tanstack/react-query";
import { powersQuery } from "../loaders/powerLoader";

/**
 * Every power of a game system, by tier then name (pages filter them)
 */
export const usePowers = (systemSlug: string) => useQuery(powersQuery(systemSlug));
