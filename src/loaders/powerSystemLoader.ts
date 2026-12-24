import { LoaderFunctionArgs } from "react-router-dom";
import { getPowerSystem, getPowerSystems } from "../services/apiPowerSystem";
import { queryClient } from "../query/queryClient";

// Every power system of a game system
export const powerSystemsQueryKey = (systemSlug: string) => ["powerSystems", systemSlug];

export const powerSystemsQuery = (systemSlug: string) => ({
  queryKey: powerSystemsQueryKey(systemSlug),
  queryFn: async () => getPowerSystems(systemSlug),
});

export const powerSystemQueryKey = (systemSlug: string, powerSystemSlug: string) => ["powerSystem", systemSlug, powerSystemSlug];

export const powerSystemQuery = (systemSlug: string, powerSystemSlug: string) => ({
  queryKey: powerSystemQueryKey(systemSlug, powerSystemSlug),
  queryFn: async () => getPowerSystem(systemSlug, powerSystemSlug),
});

export const powerSystemsLoader = async ({ params }: LoaderFunctionArgs) => {
  const { systemSlug } = params;
  if (!systemSlug) throw new Error("Missing required parameter: systemSlug");

  const query = powerSystemsQuery(systemSlug);
  return queryClient.getQueryData(query.queryKey) ?? (await queryClient.fetchQuery(query));
};

export const powerSystemLoader = async ({ params }: LoaderFunctionArgs) => {
  const { systemSlug, powerSystemSlug } = params;
  if (!systemSlug || !powerSystemSlug) throw new Error("Missing required parameters: systemSlug or powerSystemSlug");

  const query = powerSystemQuery(systemSlug, powerSystemSlug);
  return queryClient.getQueryData(query.queryKey) ?? (await queryClient.fetchQuery(query));
};
