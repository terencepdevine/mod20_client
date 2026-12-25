import { LoaderFunctionArgs } from "react-router-dom";
import { BackgroundListQuery, getBackground, getBackgrounds } from "../services/apiBackground";
import { queryClient } from "../query/queryClient";

// A system's backgrounds for a search and filters (every one with none). The key
// includes the query, and invalidating the key with no query refreshes them all.
export const backgroundsQueryKey = (systemSlug: string, query: BackgroundListQuery = {}) => ["backgrounds", systemSlug, query];

export const backgroundsQuery = (systemSlug: string, query: BackgroundListQuery = {}) => ({
  queryKey: backgroundsQueryKey(systemSlug, query),
  queryFn: async () => getBackgrounds(systemSlug, query),
});

export const backgroundQueryKey = (systemSlug: string, backgroundSlug: string) => ["background", systemSlug, backgroundSlug];

export const backgroundQuery = (systemSlug: string, backgroundSlug: string) => ({
  queryKey: backgroundQueryKey(systemSlug, backgroundSlug),
  queryFn: async () => getBackground(systemSlug, backgroundSlug),
});

export const backgroundsLoader = async ({ params }: LoaderFunctionArgs) => {
  const { systemSlug } = params;
  if (!systemSlug) throw new Error("Missing required parameter: systemSlug");

  const query = backgroundsQuery(systemSlug);
  return queryClient.getQueryData(query.queryKey) ?? (await queryClient.fetchQuery(query));
};

export const backgroundLoader = async ({ params }: LoaderFunctionArgs) => {
  const { systemSlug, backgroundSlug } = params;
  if (!systemSlug || !backgroundSlug) throw new Error("Missing required parameters: systemSlug or backgroundSlug");

  const query = backgroundQuery(systemSlug, backgroundSlug);
  return queryClient.getQueryData(query.queryKey) ?? (await queryClient.fetchQuery(query));
};
