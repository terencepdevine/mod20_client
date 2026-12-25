import { LoaderFunctionArgs } from "react-router-dom";
import { getRaces, RaceListQuery } from "../services/apiSystem";
import { queryClient } from "../query/queryClient";

// A system's races for a search and filters (every one with none). The key
// includes the query, and invalidating the key with no query refreshes them all.
export const racesQueryKey = (systemSlug: string, query: RaceListQuery = {}) => ["races", systemSlug, query];

export const racesQuery = (systemSlug: string, query: RaceListQuery = {}) => ({
  queryKey: racesQueryKey(systemSlug, query),
  queryFn: async () => getRaces(systemSlug, query),
});

export const racesLoader = async ({ params }: LoaderFunctionArgs) => {
  const systemSlug = params.systemSlug;

  if (!systemSlug) {
    throw new Error("Missing required parameter: systemSlug");
  }

  const query = racesQuery(systemSlug);

  return (
    queryClient.getQueryData(query.queryKey) ??
    (await queryClient.fetchQuery(query))
  );
};
