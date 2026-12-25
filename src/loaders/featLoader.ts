import { LoaderFunctionArgs } from "react-router-dom";
import { FeatListQuery, getFeat, getFeats } from "../services/apiFeat";
import { queryClient } from "../query/queryClient";

// A system's feats for a search and filters (every one with none). The key
// includes the query, and invalidating the key with no query refreshes them all.
export const featsQueryKey = (systemSlug: string, query: FeatListQuery = {}) => ["feats", systemSlug, query];

export const featsQuery = (systemSlug: string, query: FeatListQuery = {}) => ({
  queryKey: featsQueryKey(systemSlug, query),
  queryFn: async () => getFeats(systemSlug, query),
});

export const featQueryKey = (systemSlug: string, featSlug: string) => ["feat", systemSlug, featSlug];

export const featQuery = (systemSlug: string, featSlug: string) => ({
  queryKey: featQueryKey(systemSlug, featSlug),
  queryFn: async () => getFeat(systemSlug, featSlug),
});

export const featsLoader = async ({ params }: LoaderFunctionArgs) => {
  const { systemSlug } = params;
  if (!systemSlug) throw new Error("Missing required parameter: systemSlug");

  const query = featsQuery(systemSlug);
  return queryClient.getQueryData(query.queryKey) ?? (await queryClient.fetchQuery(query));
};

export const featLoader = async ({ params }: LoaderFunctionArgs) => {
  const { systemSlug, featSlug } = params;
  if (!systemSlug || !featSlug) throw new Error("Missing required parameters: systemSlug or featSlug");

  const query = featQuery(systemSlug, featSlug);
  return queryClient.getQueryData(query.queryKey) ?? (await queryClient.fetchQuery(query));
};
