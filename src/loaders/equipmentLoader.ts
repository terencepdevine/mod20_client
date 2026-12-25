import { LoaderFunctionArgs } from "react-router-dom";
import { EquipmentListQuery, getEquipment, getEquipmentList } from "../services/apiEquipment";
import { queryClient } from "../query/queryClient";

// A system's items for a search and filters (every one with none). The key
// includes the query, and invalidating the key with no query refreshes them all. Item pickers share the one with no query.
export const equipmentListQueryKey = (systemSlug: string, query: EquipmentListQuery = {}) => ["equipment", systemSlug, query];

export const equipmentListQuery = (systemSlug: string, query: EquipmentListQuery = {}) => ({
  queryKey: equipmentListQueryKey(systemSlug, query),
  queryFn: async () => getEquipmentList(systemSlug, query),
});

export const equipmentQueryKey = (systemSlug: string, equipmentSlug: string) => [
  "equipment-item",
  systemSlug,
  equipmentSlug,
];

export const equipmentQuery = (systemSlug: string, equipmentSlug: string) => ({
  queryKey: equipmentQueryKey(systemSlug, equipmentSlug),
  queryFn: async () => getEquipment(systemSlug, equipmentSlug),
});

export const equipmentListLoader = async ({ params }: LoaderFunctionArgs) => {
  const { systemSlug } = params;
  if (!systemSlug) throw new Error("Missing required parameter: systemSlug");

  const query = equipmentListQuery(systemSlug);
  return queryClient.getQueryData(query.queryKey) ?? (await queryClient.fetchQuery(query));
};

export const equipmentLoader = async ({ params }: LoaderFunctionArgs) => {
  const { systemSlug, equipmentSlug } = params;
  if (!systemSlug || !equipmentSlug) {
    throw new Error("Missing required parameters: systemSlug or equipmentSlug");
  }

  const query = equipmentQuery(systemSlug, equipmentSlug);
  return queryClient.getQueryData(query.queryKey) ?? (await queryClient.fetchQuery(query));
};
