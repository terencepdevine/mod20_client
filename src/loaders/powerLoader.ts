import { LoaderFunctionArgs } from "react-router-dom";
import { getPower, getPowers, PowerListQuery } from "../services/apiPower";
import { queryClient } from "../query/queryClient";

// A system's powers for a search and filters (every one with none). The key
// includes the query, and invalidating the key with no query refreshes them all. Power pickers share the one with no query.
export const powersQueryKey = (systemSlug: string, query: PowerListQuery = {}) => ["powers", systemSlug, query];

export const powersQuery = (systemSlug: string, query: PowerListQuery = {}) => ({
  queryKey: powersQueryKey(systemSlug, query),
  queryFn: async () => getPowers(systemSlug, query),
});

export const powerQueryKey = (systemSlug: string, powerSlug: string) => ["power", systemSlug, powerSlug];

export const powerQuery = (systemSlug: string, powerSlug: string) => ({
  queryKey: powerQueryKey(systemSlug, powerSlug),
  queryFn: async () => getPower(systemSlug, powerSlug),
});

export const powersLoader = async ({ params }: LoaderFunctionArgs) => {
  const { systemSlug } = params;
  if (!systemSlug) throw new Error("Missing required parameter: systemSlug");

  const query = powersQuery(systemSlug);
  return queryClient.getQueryData(query.queryKey) ?? (await queryClient.fetchQuery(query));
};

export const powerLoader = async ({ params }: LoaderFunctionArgs) => {
  const { systemSlug, powerSlug } = params;
  if (!systemSlug || !powerSlug) throw new Error("Missing required parameters: systemSlug or powerSlug");

  const query = powerQuery(systemSlug, powerSlug);
  return queryClient.getQueryData(query.queryKey) ?? (await queryClient.fetchQuery(query));
};
