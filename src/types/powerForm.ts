import {
  PowerAttack,
  PowerDurationType,
  PowerInput,
  PowerRangeType,
  PowerSystemType,
  PowerType,
  SystemListItemType,
} from "@mod20/types";

// The API's limits (mod20_api utils/powerInput.ts)
export const POWER_NAME_MIN_LENGTH = 2;
export const POWER_NAME_MAX_LENGTH = 60;
export const POWER_AMOUNT_MAX = 999;
export const POWER_DISTANCE_MAX = 99999;
export const REACTION_TRIGGER_MAX_LENGTH = 300;
export const COMPONENT_DETAILS_MAX_LENGTH = 500;
export const COMPONENT_COST_MAX = 999999;

export const RANGE_TYPE_OPTIONS: Array<{ value: PowerRangeType; label: string }> = [
  { value: "self", label: "Self" },
  { value: "touch", label: "Touch" },
  { value: "distance", label: "Distance" },
  { value: "sight", label: "Sight" },
  { value: "unlimited", label: "Unlimited" },
  { value: "special", label: "Special" },
];

export const DURATION_TYPE_OPTIONS: Array<{ value: PowerDurationType; label: string }> = [
  { value: "instantaneous", label: "Instantaneous" },
  { value: "time", label: "An amount of time" },
  { value: "untilDispelled", label: "Until dispelled" },
  { value: "special", label: "Special" },
];

/** One of the power system's components in the form, by component id */
export interface PowerComponentFormData {
  selected: boolean;
  details: string;
  costAmount: string; // "" for no cost
  costCurrency: string;
  consumed: boolean;
}

export interface PowerFormData {
  powerSystem: string;
  name: string;
  tier: string;
  category: string; // "" when the power system has no categories
  roles: string[];
  subroles: string[];
  description: string;
  higherTiers: string;
  tierZeroUpgrade: string;
  ritual: boolean;
  castingAmount: string;
  castingUnit: string;
  reactionTrigger: string;
  rangeType: PowerRangeType;
  rangeDistance: string;
  hasArea: boolean;
  areaShape: string;
  areaSize: string;
  components: Record<string, PowerComponentFormData>;
  durationType: PowerDurationType;
  durationAmount: string;
  durationUnit: string;
  concentration: boolean;
  resourceCost: string; // "" for the tier's cost
  damageTypes: string[];
  savingThrow: string; // "" for none
  attack: PowerAttack | ""; // "" for none
  conditions: string[];
}

const text = (value: number | undefined) => (value === undefined ? "" : String(value));

/**
 * Form data for a power, or for a new one of a power system: tier 1 (0 when
 * it has only tier 0), 1 Action, Self, Instantaneous
 */
export const createPowerFormData = (
  power: PowerType | undefined,
  {
    powerSystem,
    displayCurrency,
    timeUnits,
    roles = [],
  }: {
    powerSystem?: PowerSystemType;
    displayCurrency: string;
    timeUnits: SystemListItemType[];
    roles?: string[]; // A new power's lists (?role=)
  },
): PowerFormData => {
  const components = Object.fromEntries(
    (powerSystem?.components ?? []).map((component) => {
      const use = power?.components.find((entry) => entry.component.id === component.id);
      return [
        component.id,
        {
          selected: !!use,
          details: use?.details ?? "",
          costAmount: use?.cost ? String(use.cost.amount) : "",
          costCurrency: use?.cost?.currency ?? displayCurrency,
          consumed: use?.consumed === true,
        },
      ];
    }),
  );
  const firstUnit = (kind: "action" | "length") => timeUnits.find((unit) => unit.timeKind === kind)?.id ?? "";

  return {
    powerSystem: power?.powerSystem.id ?? powerSystem?.id ?? "",
    name: power?.name ?? "",
    tier: text(power?.tier ?? (powerSystem && powerSystem.maxTier === 0 ? 0 : 1)),
    category: power?.category?.id ?? powerSystem?.categories[0]?.id ?? "",
    roles: power?.roles.map((role) => role.id) ?? roles,
    subroles: power?.subroles.map((subrole) => subrole.id) ?? [],
    description: power?.description ?? "",
    higherTiers: power?.higherTiers ?? "",
    tierZeroUpgrade: power?.tierZeroUpgrade ?? "",
    ritual: power?.ritual ?? false,
    castingAmount: text(power?.castingTime.amount ?? 1),
    castingUnit: power?.castingTime.unit.id ?? firstUnit("action"),
    reactionTrigger: power?.castingTime.reactionTrigger ?? "",
    rangeType: power?.range.type ?? "self",
    rangeDistance: text(power?.range.distance),
    hasArea: !!power?.area,
    areaShape: power?.area?.shape.id ?? "",
    areaSize: text(power?.area?.size),
    components,
    durationType: power?.duration.type ?? "instantaneous",
    durationAmount: text(power?.duration.amount ?? 1),
    durationUnit: power?.duration.unit?.id ?? firstUnit("length"),
    concentration: power?.duration.concentration ?? false,
    resourceCost: text(power?.resourceCost),
    damageTypes: power?.damageTypes.map((item) => item.id) ?? [],
    savingThrow: power?.savingThrow?.id ?? "",
    attack: power?.attack ?? "",
    conditions: power?.conditions.map((item) => item.id) ?? [],
  };
};

/** Whether a power system's powers can have a resource cost (it has a pool or capacity table) */
export const hasResourceCosts = (powerSystem: PowerSystemType) =>
  powerSystem.resourceTables.some((table) => table.kind === "pool" || table.kind === "capacity");

/**
 * The request for the form, with only what the power system enables: no
 * ritual without rituals, no concentration without it, the tier text that
 * fits the tier (the other is cleared), component details, costs and
 * consuming only where the component allows them
 */
export const powerFormToInput = (
  data: PowerFormData,
  powerSystem: PowerSystemType,
  timeUnits: SystemListItemType[],
): PowerInput => {
  const tier = Number(data.tier);
  const isReaction = timeUnits.find((unit) => unit.id === data.castingUnit)?.timeKind === "reaction";
  return {
    powerSystem: data.powerSystem,
    name: data.name.trim(),
    tier,
    ...(powerSystem.categories.length && { category: data.category }),
    roles: data.roles,
    subroles: data.subroles,
    description: data.description,
    higherTiers: tier > 0 ? data.higherTiers : null,
    tierZeroUpgrade: tier === 0 ? data.tierZeroUpgrade : null,
    ...(powerSystem.rules.ritual.enabled && { ritual: data.ritual }),
    castingTime: {
      amount: Number(data.castingAmount),
      unit: data.castingUnit,
      ...(isReaction && { reactionTrigger: data.reactionTrigger.trim() }),
    },
    range:
      data.rangeType === "distance"
        ? { type: "distance", distance: Number(data.rangeDistance) }
        : { type: data.rangeType },
    area: data.hasArea ? { shape: data.areaShape, size: Number(data.areaSize) } : null,
    components: powerSystem.components
      .filter((component) => data.components[component.id]?.selected)
      .map((component) => {
        const use = data.components[component.id];
        return {
          component: component.id,
          ...(component.hasDetails && use.details.trim() && { details: use.details.trim() }),
          ...(component.hasCost && use.costAmount.trim() && {
            cost: { amount: Number(use.costAmount), currency: use.costCurrency },
          }),
          ...(component.canBeConsumed && use.consumed && { consumed: true }),
        };
      }),
    duration: {
      type: data.durationType,
      ...(data.durationType === "time" && { amount: Number(data.durationAmount), unit: data.durationUnit }),
      concentration: powerSystem.rules.concentration.enabled && data.concentration,
    },
    ...(hasResourceCosts(powerSystem) && {
      resourceCost: data.resourceCost.trim() ? Number(data.resourceCost) : null,
    }),
    damageTypes: data.damageTypes,
    savingThrow: data.savingThrow || null,
    attack: data.attack || null,
    conditions: data.conditions,
  };
};

const isWhole = (value: string, min: number, max: number) => {
  const number = Number(value);
  return value.trim() !== "" && Number.isInteger(number) && number >= min && number <= max;
};

/**
 * Form check matching the API's rules (parsePowerInput). Returns true, or
 * the first problem.
 */
export const validatePowerForm = (
  data: PowerFormData,
  powerSystem: PowerSystemType,
  timeUnits: SystemListItemType[],
): true | string => {
  const name = data.name.trim();
  if (name.length < POWER_NAME_MIN_LENGTH || name.length > POWER_NAME_MAX_LENGTH) {
    return `A name has ${POWER_NAME_MIN_LENGTH} to ${POWER_NAME_MAX_LENGTH} characters`;
  }
  if (!isWhole(data.castingAmount, 1, POWER_AMOUNT_MAX)) return `The casting time is a whole number from 1 to ${POWER_AMOUNT_MAX}`;
  if (!data.castingUnit) return "Choose a casting time unit";
  const isReaction = timeUnits.find((unit) => unit.id === data.castingUnit)?.timeKind === "reaction";
  if (isReaction && (!data.reactionTrigger.trim() || data.reactionTrigger.trim().length > REACTION_TRIGGER_MAX_LENGTH)) {
    return `A reaction needs its trigger (1 to ${REACTION_TRIGGER_MAX_LENGTH} characters)`;
  }
  if (data.rangeType === "distance" && !isWhole(data.rangeDistance, 1, POWER_DISTANCE_MAX)) {
    return `The range is a whole number from 1 to ${POWER_DISTANCE_MAX}`;
  }
  if (data.hasArea && (!data.areaShape || !isWhole(data.areaSize, 1, POWER_DISTANCE_MAX))) {
    return `An area needs a shape and a size from 1 to ${POWER_DISTANCE_MAX}`;
  }
  if (data.durationType === "time" && (!isWhole(data.durationAmount, 1, POWER_AMOUNT_MAX) || !data.durationUnit)) {
    return `A duration needs an amount from 1 to ${POWER_AMOUNT_MAX} and a unit`;
  }
  for (const component of powerSystem.components) {
    const use = data.components[component.id];
    if (!use?.selected) continue;
    if (use.details.length > COMPONENT_DETAILS_MAX_LENGTH) {
      return `${component.name}: details have ${COMPONENT_DETAILS_MAX_LENGTH} characters or fewer`;
    }
    if (use.costAmount.trim() && !isWhole(use.costAmount, 1, COMPONENT_COST_MAX)) {
      return `${component.name}: the cost is a whole number from 1 to ${COMPONENT_COST_MAX}`;
    }
  }
  if (data.resourceCost.trim() && !isWhole(data.resourceCost, 0, POWER_AMOUNT_MAX)) {
    return `The cost is a whole number from 0 to ${POWER_AMOUNT_MAX}`;
  }
  return true;
};
