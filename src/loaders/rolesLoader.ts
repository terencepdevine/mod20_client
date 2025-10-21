import { LoaderFunctionArgs } from "react-router-dom";
import { getRoles } from "../services/apiSystem";
import { queryClient } from "../query/queryClient";

export const rolesQuery = (systemSlug: string) => ({
  queryKey: ["roles", systemSlug],
  queryFn: async () => getRoles(systemSlug),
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
