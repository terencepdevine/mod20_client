import { LoaderFunctionArgs } from "react-router-dom";
import { getPower, getPowers } from "../services/apiPower";
import { queryClient } from "../query/queryClient";

// Every power of a game system (pages filter them by power system, role, ...)
export const powersQueryKey = (systemSlug: string) => ["powers", systemSlug];

export const powersQuery = (systemSlug: string) => ({
  queryKey: powersQueryKey(systemSlug),
  queryFn: async () => getPowers(systemSlug),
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
