import { LoaderFunctionArgs } from "react-router-dom";
import { getSubrole } from "../services/apiSubrole";
import { queryClient } from "../query/queryClient";

export const subroleQueryKey = (systemSlug: string, roleSlug: string, subroleSlug: string) => [
  "subrole",
  systemSlug,
  roleSlug,
  subroleSlug,
];

export const subroleQuery = (systemSlug: string, roleSlug: string, subroleSlug: string) => ({
  queryKey: subroleQueryKey(systemSlug, roleSlug, subroleSlug),
  queryFn: async () => getSubrole(systemSlug, roleSlug, subroleSlug),
});

export const subroleLoader = async ({ params }: LoaderFunctionArgs) => {
  const { systemSlug, sectionSlug, subroleSlug } = params;
  if (!systemSlug || !sectionSlug || !subroleSlug) {
    throw new Error("Missing required parameters: systemSlug, sectionSlug or subroleSlug");
  }

  const query = subroleQuery(systemSlug, sectionSlug, subroleSlug);
  return queryClient.getQueryData(query.queryKey) ?? (await queryClient.fetchQuery(query));
};
