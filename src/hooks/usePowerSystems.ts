import { useQuery } from "@tanstack/react-query";
import { powerSystemsQuery } from "../loaders/powerSystemLoader";

/**
 * Every power system of a game system, in display order
 */
export const usePowerSystems = (systemSlug: string) => useQuery(powerSystemsQuery(systemSlug));
