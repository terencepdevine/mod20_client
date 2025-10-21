import { LoaderFunctionArgs } from "react-router-dom";
import { getRaces } from "../services/apiSystem";
import { queryClient } from "../query/queryClient";

export const racesQuery = (systemSlug: string) => ({
  queryKey: ["races", systemSlug],
  queryFn: async () => getRaces(systemSlug),
});

export const racesLoader = async ({ params }: LoaderFunctionArgs) => {
  const systemSlug = params.systemSlug;

  if (!systemSlug) {
    throw new Error("Missing required parameter: systemSlug");
  }

  const query = racesQuery(systemSlug);

  return (
    queryClient.getQueryData(query.queryKey) ??
    (await queryClient.fetchQuery(query))
  );
};
