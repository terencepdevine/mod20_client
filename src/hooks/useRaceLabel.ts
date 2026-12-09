import { useSystem } from "./useProvider";
import { getRaceLabel, LabelOptions } from "../utils/systemLabels";

/**
 * What the current system calls races (getRaceLabel), for components inside
 * a SystemProvider: raceLabel(), raceLabel({ plural: true }), ...
 */
export const useRaceLabel = () => {
  const { data: system } = useSystem();
  return (options?: LabelOptions) => getRaceLabel(system, options);
};
