import { useSystem } from "./useProvider";
import { getRoleLabel, LabelOptions } from "../utils/systemLabels";

/**
 * What the current system calls roles (getRoleLabel), for components inside
 * a SystemProvider: roleLabel(), roleLabel({ plural: true }), ...
 */
export const useRoleLabel = () => {
  const { data: system } = useSystem();
  return (options?: LabelOptions) => getRoleLabel(system, options);
};
