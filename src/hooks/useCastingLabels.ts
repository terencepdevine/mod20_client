import { useMemo } from "react";
import { CastingLabels, castingLabels, CastingLabelSource } from "../utils/castingLabels";

/**
 * The words a power system uses (castingLabels), for components: "Spell
 * Slots", "Cantrips", "Spell save DC", built from its labels only
 */
export const useCastingLabels = (powerSystem: CastingLabelSource): CastingLabels =>
  useMemo(() => castingLabels(powerSystem), [powerSystem]);
