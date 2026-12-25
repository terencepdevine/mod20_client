import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { powersQuery } from "../loaders/powerLoader";
import { PowerListQuery } from "../services/apiPower";

/**
 * A game system's powers as rows, by tier then name, narrowed by the query
 * (power system, role, tier, search, ...). Without a query every power: the
 * power pickers share that one fetch. While a new search loads, the last
 * rows stay on screen. `enabled: false` waits (a role not loaded yet).
 */
export const usePowers = (systemSlug: string, query: PowerListQuery = {}, { enabled = true }: { enabled?: boolean } = {}) =>
  useQuery({ ...powersQuery(systemSlug, query), placeholderData: keepPreviousData, enabled });
