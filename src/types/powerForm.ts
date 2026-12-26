import {
  AreaMeasurement,
  PowerAttack,
  PowerDice,
  PowerDurationType,
  PowerEffect,
  PowerEffectKind,
  PowerInput,
  PowerRangeType,
  PowerRangeUnit,
  PowerSaveEffect,
  PowerSystemType,
  PowerType,
  SystemListItemType,
} from "@mod20/types";

// The API's limits (mod20_api utils/powerInput.ts)
export const POWER_NAME_MIN_LENGTH = 2;
export const POWER_NAME_MAX_LENGTH = 60;
export const POWER_AMOUNT_MAX = 999;
export const POWER_DISTANCE_MAX = 99999;
export const TRIGGER_MAX_LENGTH = 300;
export const COMPONENT_DETAILS_MAX_LENGTH = 500;
export const COMPONENT_COST_MAX = 999999;
export const POWER_EFFECTS_MAX = 6;
export const DICE_COUNT_MAX = 99;
export const DICE_SIDES_MIN = 2;
export const DICE_SIDES_MAX = 100;
export const FLAT_AMOUNT_MAX = 999;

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

export const SAVE_EFFECT_OPTIONS: Array<{ value: PowerSaveEffect | ""; label: string }> = [
  { value: "", label: "Not stated" },
  { value: "none", label: "No effect" },
  { value: "half", label: "Half damage" },
  { value: "special", label: "As described" },
];

export const MEASUREMENT_LABELS: Record<AreaMeasurement, string> = {
  radius: "Radius",
  diameter: "Diameter",
  length: "Length",
  width: "Width",
  height: "Height",
  size: "Size",
  distance: "Distance",
};

/** One of the power system's components in the form, by component id */
export interface PowerComponentFormData {
  selected: boolean;
  details: string;
  costAmount: string; // "" for no cost
  costCurrency: string;
  consumed: boolean;
}

/** A damage or healing effect in the form; dice are text ("8d6" or "5") */
export interface PowerEffectFormData {
  kind: PowerEffectKind;
  dice: string;
  addAbility: boolean;
  damageTypes: string[];
  perHigherTier: string; // "" for none; tier 1 and up
  atLevels: Array<{ level: string; dice: string }>; // Tier 0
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
  trigger: string; // "" for none; required for reactions
  rangeType: PowerRangeType;
  rangeDistance: string;
  rangeUnit: PowerRangeUnit;
  hasArea: boolean;
  areaShape: string;
  // By measurement; only the shape's are sent
  areaMeasurements: Partial<Record<AreaMeasurement, string>>;
  components: Record<string, PowerComponentFormData>;
  durationType: PowerDurationType;
  durationAmount: string;
  durationUnit: string;
  concentration: boolean;
  resourceCost: string; // "" for the tier's cost
  effects: PowerEffectFormData[];
  damageTypes: string[]; // Only sent without effects
  savingThrow: string; // "" for none
  saveEffect: PowerSaveEffect | ""; // "" for not stated
  attack: PowerAttack | ""; // "" for none
  conditions: string[];
}

const text = (value: number | undefined) => (value === undefined ? "" : String(value));

export const newEffect = (): PowerEffectFormData => ({
  kind: "damage",
  dice: "",
  addAbility: false,
  damageTypes: [],
  perHigherTier: "",
  atLevels: [],
});

const effectToFormData = (effect: PowerEffect<{ id: string }>): PowerEffectFormData => ({
  kind: effect.kind,
  dice: String(effect.dice),
  addAbility: effect.addAbility,
  damageTypes: effect.damageTypes.map((type) => type.id),
  perHigherTier: effect.perHigherTier === undefined ? "" : String(effect.perHigherTier),
  atLevels: effect.atLevels.map((step) => ({ level: String(step.level), dice: String(step.dice) })),
});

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
  const measurements = Object.fromEntries(
    Object.entries(power?.area?.measurements ?? {}).map(([measurement, value]) => [measurement, text(value)]),
  );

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
    trigger: power?.castingTime.trigger ?? "",
    rangeType: power?.range.type ?? "self",
    rangeDistance: text(power?.range.distance),
    rangeUnit: power?.range.unit ?? "distance",
    hasArea: !!power?.area,
    areaShape: power?.area?.shape.id ?? "",
    areaMeasurements: measurements,
    components,
    durationType: power?.duration.type ?? "instantaneous",
    durationAmount: text(power?.duration.amount ?? 1),
    durationUnit: power?.duration.unit?.id ?? firstUnit("length"),
    concentration: power?.duration.concentration ?? false,
    resourceCost: text(power?.resourceCost),
    effects: power?.effects.map(effectToFormData) ?? [],
    damageTypes: power?.damageTypes.map((item) => item.id) ?? [],
    savingThrow: power?.savingThrow?.id ?? "",
    saveEffect: power?.saveEffect ?? "",
    attack: power?.attack ?? "",
    conditions: power?.conditions.map((item) => item.id) ?? [],
  };
};

/** Whether a power system's powers can have a resource cost (it has a pool or capacity table) */
export const hasResourceCosts = (powerSystem: PowerSystemType) =>
  powerSystem.resourceTables.some((table) => table.kind === "pool" || table.kind === "capacity");

// "8d6" stays text, "5" becomes the flat number 5
const toDice = (value: string): PowerDice => (/^\d+$/.test(value.trim()) ? Number(value) : value.trim());

/**
 * The request for the form, with only what the power system enables: no
 * ritual without rituals, no concentration without it, the tier text and
 * effect scaling that fit the tier (the other is cleared), the shape's own
 * measurements, component details, costs and consuming only where the
 * component allows them, and damage types only without effects (with
 * effects the API takes them from those)
 */
export const powerFormToInput = (
  data: PowerFormData,
  powerSystem: PowerSystemType,
  timeUnits: SystemListItemType[],
  shapes: SystemListItemType[],
): PowerInput => {
  const tier = Number(data.tier);
  const unitKind = timeUnits.find((unit) => unit.id === data.castingUnit)?.timeKind;
  const shape = shapes.find((entry) => entry.id === data.areaShape);
  const trigger = data.trigger.trim();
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
      ...(unitKind !== "length" && trigger && { trigger }),
    },
    range:
      data.rangeType === "distance"
        ? { type: "distance", distance: Number(data.rangeDistance), unit: data.rangeUnit }
        : { type: data.rangeType },
    area:
      data.hasArea && shape
        ? {
            shape: shape.id,
            measurements: Object.fromEntries(
              (shape.measurements ?? []).map((measurement) => [measurement, Number(data.areaMeasurements[measurement])]),
            ),
          }
        : null,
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
    effects: data.effects.map((effect) => ({
      kind: effect.kind,
      dice: toDice(effect.dice),
      addAbility: effect.addAbility,
      damageTypes: effect.kind === "damage" ? effect.damageTypes : [],
      ...(tier > 0 && effect.perHigherTier.trim() && { perHigherTier: toDice(effect.perHigherTier) }),
      atLevels:
        tier === 0 ? effect.atLevels.map((step) => ({ level: Number(step.level), dice: toDice(step.dice) })) : [],
    })),
    ...(!data.effects.length && { damageTypes: data.damageTypes }),
    savingThrow: data.savingThrow || null,
    saveEffect: (data.savingThrow && data.saveEffect) || null,
    attack: data.attack || null,
    conditions: data.conditions,
  };
};

const isWhole = (value: string, min: number, max: number) => {
  const number = Number(value);
  return value.trim() !== "" && Number.isInteger(number) && number >= min && number <= max;
};

/** "8d6" (1 to 99 dice of 2 to 100 sides) or a flat number from 1 to 999 */
export const isDice = (value: string) => {
  const trimmed = value.trim();
  if (/^\d+$/.test(trimmed)) return isWhole(trimmed, 1, FLAT_AMOUNT_MAX);
  const match = /^(\d+)d(\d+)$/.exec(trimmed);
  return (
    !!match &&
    Number(match[1]) >= 1 &&
    Number(match[1]) <= DICE_COUNT_MAX &&
    Number(match[2]) >= DICE_SIDES_MIN &&
    Number(match[2]) <= DICE_SIDES_MAX
  );
};

const DICE_RULE = `dice such as 8d6, or a number from 1 to ${FLAT_AMOUNT_MAX}`;

/**
 * Form check matching the API's rules (parsePowerInput). Returns true, or
 * the first problem.
 */
export const validatePowerForm = (
  data: PowerFormData,
  powerSystem: PowerSystemType,
  timeUnits: SystemListItemType[],
  shapes: SystemListItemType[],
  maxLevel: number,
): true | string => {
  const name = data.name.trim();
  if (name.length < POWER_NAME_MIN_LENGTH || name.length > POWER_NAME_MAX_LENGTH) {
    return `A name has ${POWER_NAME_MIN_LENGTH} to ${POWER_NAME_MAX_LENGTH} characters`;
  }
  if (!isWhole(data.castingAmount, 1, POWER_AMOUNT_MAX)) return `The casting time is a whole number from 1 to ${POWER_AMOUNT_MAX}`;
  if (!data.castingUnit) return "Choose a casting time unit";
  const unitKind = timeUnits.find((unit) => unit.id === data.castingUnit)?.timeKind;
  const trigger = data.trigger.trim();
  if (unitKind === "reaction" && !trigger) return "A reaction needs its trigger";
  if (unitKind !== "length" && trigger.length > TRIGGER_MAX_LENGTH) return `A trigger has ${TRIGGER_MAX_LENGTH} characters or fewer`;
  if (data.rangeType === "distance" && !isWhole(data.rangeDistance, 1, POWER_DISTANCE_MAX)) {
    return `The range is a whole number from 1 to ${POWER_DISTANCE_MAX}`;
  }
  if (data.hasArea) {
    const shape = shapes.find((entry) => entry.id === data.areaShape);
    if (!shape) return "An area needs a shape";
    for (const measurement of shape.measurements ?? []) {
      if (!isWhole(data.areaMeasurements[measurement] ?? "", 1, POWER_DISTANCE_MAX)) {
        return `A ${shape.name}'s ${MEASUREMENT_LABELS[measurement].toLowerCase()} is a whole number from 1 to ${POWER_DISTANCE_MAX}`;
      }
    }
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
  if (data.effects.length > POWER_EFFECTS_MAX) return `A power has at most ${POWER_EFFECTS_MAX} effects`;
  const tier = Number(data.tier);
  for (const [index, effect] of data.effects.entries()) {
    const position = `Effect ${index + 1}`;
    if (!isDice(effect.dice)) return `${position}: ${DICE_RULE}`;
    if (effect.kind === "damage" && !effect.damageTypes.length) return `${position}: choose a damage type`;
    if (tier > 0 && effect.perHigherTier.trim() && !isDice(effect.perHigherTier)) return `${position}: per higher tier is ${DICE_RULE}`;
    if (tier === 0) {
      let previous = 1;
      for (const step of effect.atLevels) {
        if (!isWhole(step.level, previous + 1, maxLevel)) {
          return `${position}: each level is higher than the one before, up to ${maxLevel}`;
        }
        if (!isDice(step.dice)) return `${position}: at level ${step.level}, ${DICE_RULE}`;
        previous = Number(step.level);
      }
    }
  }
  return true;
};
