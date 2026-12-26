import { SystemListItemType } from "@mod20/types";
import { useSystem } from "./useProvider";
import { useSystemList } from "./useSystemList";

const NONE: SystemListItemType[] = [];

/**
 * The current system's recharges list (Short Rest, Long Rest, or its own),
 * in order, for pickers of what restores uses. Empty until it loads.
 */
export const useRecharges = (): SystemListItemType[] => {
  const { data: system } = useSystem();
  const { data } = useSystemList(system?.slug ?? "", system ? "recharges" : undefined);
  return data ?? NONE;
};
