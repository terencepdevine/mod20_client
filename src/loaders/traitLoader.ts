import { LoaderFunctionArgs } from "react-router-dom";
import { queryClient } from "../query/queryClient";
import { traitQuery } from "../hooks/useTraits";

export const traitLoader = async ({ params }: LoaderFunctionArgs) => {
  const { systemSlug, sectionSlug } = params;

  if (!systemSlug || !sectionSlug) {
    throw new Error("Missing required parameters: systemSlug and sectionSlug");
  }

  const query = traitQuery(systemSlug, sectionSlug);

  return (
    queryClient.getQueryData(query.queryKey) ??
    (await queryClient.fetchQuery(query))
  );
};
