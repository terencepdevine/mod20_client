import { queryClient } from "../query/queryClient";
import { getSystems, SystemListQuery } from "../services/apiSystem";

// Every system as a summary, for a search (every one with none)
export const systemsQueryKey = (query: SystemListQuery = {}) => ["systems", query];

export const systemsQuery = (query: SystemListQuery = {}) => ({
  queryKey: systemsQueryKey(query),
  queryFn: async () => getSystems(query),
});

export const systemsLoader = async () => {
  const query = systemsQuery();

  return (
    queryClient.getQueryData(query.queryKey) ??
    (await queryClient.fetchQuery(query))
  );
};
