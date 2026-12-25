import {
  PowerArea,
  PowerCastingTime,
  PowerCategorySummary,
  PowerDuration,
  PowerListPowerSystem,
  PowerListResponse,
  PowerListSummary,
  PowerListTerm,
} from "@mod20/types";

/**
 * A row of a list of powers with the words it points at filled in from the
 * response's included: its power system, category, time units and area
 * shape
 */
export type PowerRow = Omit<PowerListSummary, "powerSystem" | "category" | "castingTime" | "area" | "duration"> & {
  powerSystem: PowerListPowerSystem;
  category?: PowerCategorySummary;
  castingTime: PowerCastingTime<PowerListTerm>;
  area?: PowerArea<PowerListTerm>;
  duration: PowerDuration<PowerListTerm>;
};

/** A list of powers, ready to show */
export interface PowerList {
  powers: PowerRow[];
  powerSystems: PowerListPowerSystem[]; // Those the powers belong to, in display order
}

/** Fills each row in from the words its response includes once */
export const resolvePowerList = ({ data, included }: PowerListResponse): PowerList => {
  const powerSystems = new Map(included.powerSystems.map((entry) => [entry.id, entry]));
  const terms = new Map(included.terms.map((term) => [term.id, term]));
  // The response includes every term and power system its rows use
  const term = (id: string) => terms.get(id) as PowerListTerm;

  const powers = data.map((power): PowerRow => {
    const powerSystem = powerSystems.get(power.powerSystem) as PowerListPowerSystem;
    const { castingTime, area, duration, category, ...rest } = power;
    return {
      ...rest,
      powerSystem,
      category: powerSystem.categories.find((entry) => entry.id === category),
      castingTime: { ...castingTime, unit: term(castingTime.unit) },
      area: area && { ...area, shape: term(area.shape) },
      duration: { ...duration, unit: duration.unit === undefined ? undefined : term(duration.unit) },
    };
  });
  return { powers, powerSystems: included.powerSystems };
};
