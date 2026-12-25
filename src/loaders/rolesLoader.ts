import { LoaderFunctionArgs } from "react-router-dom";
import { getRoles, RoleListQuery } from "../services/apiSystem";
import { queryClient } from "../query/queryClient";

// A system's roles for a search and filters (every one with none). The key
// includes the query, and invalidating the key with no query refreshes them all.
export const rolesQueryKey = (systemSlug: string, query: RoleListQuery = {}) => ["roles", systemSlug, query];

export const rolesQuery = (systemSlug: string, query: RoleListQuery = {}) => ({
  queryKey: rolesQueryKey(systemSlug, query),
  queryFn: async () => getRoles(systemSlug, query),
});

export const rolesLoader = async ({ params }: LoaderFunctionArgs) => {
  const systemSlug = params.systemSlug;

  if (!systemSlug) {
    throw new Error("Missing required parameter: systemSlug");
  }

  const query = rolesQuery(systemSlug);

  return (
    queryClient.getQueryData(query.queryKey) ??
    (await queryClient.fetchQuery(query))
  );
};
