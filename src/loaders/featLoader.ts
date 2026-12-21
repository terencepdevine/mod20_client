import { LoaderFunctionArgs } from "react-router-dom";
import { getFeat, getFeats } from "../services/apiFeat";
import { queryClient } from "../query/queryClient";

// Every feat of a system (the lists filter it)
export const featsQueryKey = (systemSlug: string) => ["feats", systemSlug];

export const featsQuery = (systemSlug: string) => ({
  queryKey: featsQueryKey(systemSlug),
  queryFn: async () => getFeats(systemSlug),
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
