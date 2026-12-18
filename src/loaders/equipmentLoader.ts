import { LoaderFunctionArgs } from "react-router-dom";
import { getEquipment, getEquipmentList } from "../services/apiEquipment";
import { queryClient } from "../query/queryClient";

// Every item of a system (the admin list and the item pickers filter it)
export const equipmentListQueryKey = (systemSlug: string) => ["equipment", systemSlug];

export const equipmentListQuery = (systemSlug: string) => ({
  queryKey: equipmentListQueryKey(systemSlug),
  queryFn: async () => getEquipmentList(systemSlug),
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
