import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { SystemListInput, SystemListItemType, SystemListKind, SystemListsByKind } from "@mod20/types";
import { getSystemList, getSystemLists, saveSystemList } from "../services/apiSystemList";
import { SYSTEM_LIST_META } from "../utils/systemListUtils";

export const systemListQueryKey = (systemSlug: string, kind: SystemListKind) => [
  "systemList",
  systemSlug,
  kind,
];

export const systemListsQueryKey = (systemSlug: string, kinds: readonly SystemListKind[]) => [
  "systemLists",
  systemSlug,
  [...kinds].sort(),
];

const NO_ITEMS: SystemListItemType[] = [];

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
 * Several system lists in one request, for a form that needs them all.
 * Each list also fills its own cache entry, so useSystemList calls in the
 * form's fields are answered from the same request. Lists are empty until
 * they load.
 */
export function useSystemLists<K extends SystemListKind>(systemSlug: string, kinds: readonly K[]) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: systemListsQueryKey(systemSlug, kinds),
    queryFn: async () => {
      const lists = await getSystemLists(systemSlug, kinds);
      for (const kind of kinds) queryClient.setQueryData(systemListQueryKey(systemSlug, kind), lists[kind]);
      return lists;
    },
  });
  const lists = useMemo(
    () => Object.fromEntries(kinds.map((kind) => [kind, query.data?.[kind] ?? NO_ITEMS])) as SystemListsByKind<K>,
    [kinds, query.data],
  );
  return { lists, isSuccess: query.isSuccess, isPending: query.isPending };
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
      queryClient.invalidateQueries({ queryKey: ["systemLists", systemSlug] });
      toast.success(`${SYSTEM_LIST_META[kind].label} saved`);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
