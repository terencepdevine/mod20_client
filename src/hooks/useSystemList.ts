import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { SystemListInput, SystemListKind } from "@mod20/types";
import { getSystemList, saveSystemList } from "../services/apiSystemList";
import { SYSTEM_LIST_META } from "../utils/systemListUtils";

export const systemListQueryKey = (systemSlug: string, kind: SystemListKind) => [
  "systemList",
  systemSlug,
  kind,
];

/**
 * Items of one system list (e.g. damage types), in order. With no kind
 * nothing is fetched (a list that only some pages need).
 */
export function useSystemList(systemSlug: string, kind: SystemListKind | undefined) {
  return useQuery({
    queryKey: systemListQueryKey(systemSlug, kind as SystemListKind),
    queryFn: () => getSystemList(systemSlug, kind as SystemListKind),
    enabled: kind !== undefined,
  });
}

/**
 * Saves a whole system list and refreshes the cached items
 */
export function useSaveSystemList(systemSlug: string, kind: SystemListKind) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (list: SystemListInput) =>
      saveSystemList(systemSlug, kind, list),
    onSuccess: (items) => {
      queryClient.setQueryData(systemListQueryKey(systemSlug, kind), items);
      toast.success(`${SYSTEM_LIST_META[kind].label} saved`);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
