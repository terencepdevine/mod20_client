import { LoaderFunctionArgs } from "react-router-dom";
import { getBackground, getBackgrounds } from "../services/apiBackground";
import { queryClient } from "../query/queryClient";

// Every background of a system
export const backgroundsQueryKey = (systemSlug: string) => ["backgrounds", systemSlug];

export const backgroundsQuery = (systemSlug: string) => ({
  queryKey: backgroundsQueryKey(systemSlug),
  queryFn: async () => getBackgrounds(systemSlug),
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
