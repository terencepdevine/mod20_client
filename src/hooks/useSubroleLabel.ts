import { useSystem } from "./useProvider";
import { getSubroleLabel, LabelOptions } from "../utils/systemLabels";

/**
 * What the current system calls subroles (getSubroleLabel), for components
 * inside a SystemProvider: subroleLabel(), subroleLabel({ plural: true }), ...
 */
export const useSubroleLabel = () => {
  const { data: system } = useSystem();
  return (options?: LabelOptions) => getSubroleLabel(system, options);
};
