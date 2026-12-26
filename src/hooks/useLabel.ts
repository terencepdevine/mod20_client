import { LabelledEntity } from "@mod20/types";
import { useSystem } from "./useProvider";
import { getLabel, LabelOptions } from "../utils/systemLabels";

/**
 * What the current system calls things (getLabel), for components inside a
 * SystemProvider: label("hitPoints"), label("skill", { plural: true }), ...
 */
export const useLabel = () => {
  const { data: system } = useSystem();
  return (entity: LabelledEntity, options?: LabelOptions) => getLabel(system, entity, options);
};
