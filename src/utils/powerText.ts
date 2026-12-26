import {
  AreaMeasurement,
  PowerAreaMeasurements,
  PowerComponentSummary,
  PowerComponentUse,
  PowerEffect,
  PowerRange,
  PowerSaveEffect,
  SystemGameplay,
  SystemUnit,
  TimeUnitKind,
} from "@mod20/types";
import { CastingLabels, pluralOf } from "./castingLabels";
import { formatPrice } from "./currency";

type Gameplay = Pick<SystemGameplay, "currencies" | "displayCurrency" | "units">;

/**
 * What powerText reads: a whole power (PowerType), or a row of a list
 * (PowerRow), whose roles are names and components abbreviations
 */
export interface PowerTextSource {
  tier: number;
  category?: { name: string };
  roles: Array<string | { name: string }>;
  castingTime: { amount: number; unit: { name: string; timeKind?: TimeUnitKind }; trigger?: string };
  ritual: boolean;
  area?: { measurements: PowerAreaMeasurements; shape: { name: string; measurements?: AreaMeasurement[] } };
  range: PowerRange;
  components: Array<string | PowerComponentUse<PowerComponentSummary>>;
  duration: { type: string; amount?: number; unit?: { name: string }; concentration: boolean };
  powerSystem: { labels: { tier: string } };
}

const RANGE_WORDS: Record<string, string> = {
  self: "Self",
  touch: "Touch",
  sight: "Sight",
  unlimited: "Unlimited",
  special: "Special",
};

/** "Minute" for 1, "10 Minutes" otherwise */
const amountOf = (amount: number, unit: string) => (amount === 1 ? `1 ${unit}` : `${amount} ${pluralOf(unit)}`);

// How a measurement reads after an amount ("100 feet long") and in a compound ("20-foot-radius")
const MEASUREMENT_WORDS: Record<AreaMeasurement, { after: string; compound: string }> = {
  radius: { after: "in radius", compound: "-radius" },
  diameter: { after: "in diameter", compound: "-diameter" },
  length: { after: "long", compound: "" },
  width: { after: "wide", compound: "-wide" },
  height: { after: "high", compound: "-high" },
  size: { after: "on each side", compound: "" },
  distance: { after: "", compound: "" },
};

/**
 * An area in the system's distance unit, its measurements in the shape's
 * order: "20-foot-radius Sphere", "10-foot-radius, 40-foot-high Cylinder",
 * "15-foot Cone"; with a width, as 2024 words a Line: "Line 100 feet long and
 * 5 feet wide"
 */
export const areaText = (
  area: { measurements: PowerAreaMeasurements; shape: { name: string; measurements?: AreaMeasurement[] } },
  unit: SystemUnit,
) => {
  const order = area.shape.measurements ?? (Object.keys(area.measurements) as AreaMeasurement[]);
  const values = order.flatMap((measurement) => {
    const value = area.measurements[measurement];
    return value === undefined ? [] : [{ measurement, value }];
  });
  if (values.some(({ measurement }) => measurement === "width")) {
    const parts = values.map(({ measurement, value }) =>
      [value, value === 1 ? unit.name : unit.plural, MEASUREMENT_WORDS[measurement].after].filter(Boolean).join(" "),
    );
    return `${area.shape.name} ${parts.join(" and ")}`;
  }
  const compounds = values.map(({ measurement, value }) => `${value}-${unit.name}${MEASUREMENT_WORDS[measurement].compound}`);
  return `${compounds.join(", ")} ${area.shape.name}`;
};

/** "Fire", "Fire or Radiant", "Acid, Cold or Fire": the caster picks one */
const typeList = (names: string[]) =>
  names.length > 1 ? `${names.slice(0, -1).join(", ")} or ${names[names.length - 1]}` : (names[0] ?? "");

/**
 * One damage or healing effect: "8d6 Fire, +1d6 for each Level above 3",
 * "2d8 + your Spellcasting Ability modifier, +2d8 for each Level above 1",
 * "1d10 Fire; 2d10 at level 5, 3d10 at level 11, 4d10 at level 17"
 */
export const effectText = (
  effect: PowerEffect<{ name: string }>,
  power: { tier: number; powerSystem: { name: string; labels: { tier: string } } },
) => {
  const types = typeList(effect.damageTypes.map((type) => type.name));
  const base = [String(effect.dice), types].filter(Boolean).join(" ");
  const ability = effect.addAbility ? ` + your ${power.powerSystem.name} Ability modifier` : "";
  const scaling =
    effect.perHigherTier !== undefined
      ? `, +${effect.perHigherTier} for each ${power.powerSystem.labels.tier} above ${power.tier}`
      : effect.atLevels.length
        ? `; ${effect.atLevels.map((step) => `${step.dice} at level ${step.level}`).join(", ")}`
        : "";
  return `${base}${ability}${scaling}`;
};

const SAVE_EFFECT_WORDS: Record<PowerSaveEffect, string> = {
  none: "no effect on a success",
  half: "half damage on a success",
  special: "see the description for a success",
};

/** "Dexterity saving throw, half damage on a success" */
export const saveText = (savingThrow: { name: string } | null, saveEffect: PowerSaveEffect | null) =>
  savingThrow ? [`${savingThrow.name} saving throw`, saveEffect && SAVE_EFFECT_WORDS[saveEffect]].filter(Boolean).join(", ") : "";

/**
 * A power's lines as 2024 spells word them, every word from its power
 * system's labels: "Level 3 Evocation (Sorcerer, Wizard)", "Evocation
 * Cantrip", "Action or Ritual", "150 ft (20-ft Sphere)", "V, S, M (a ball of
 * bat guano)", "Concentration, up to 1 Minute"
 */
export const powerText = (power: PowerTextSource, words: CastingLabels, gameplay: Gameplay) => {
  const { units } = gameplay;
  const category = power.category?.name;
  const tierName = words.tierName(power.tier);
  const roles = power.roles.map((role) => (typeof role === "string" ? role : role.name));

  /** "Level 3 Evocation" or "Evocation Cantrip"; no category: "Level 3" */
  const tierCategory =
    power.tier === 0 ? [category, tierName].filter(Boolean).join(" ") : [tierName, category].filter(Boolean).join(" ");

  const { amount, unit, trigger } = power.castingTime;
  // One action or reaction reads as the unit alone: "Action", "Reaction"
  const castingBase = amount === 1 && unit.timeKind !== "length" ? unit.name : amountOf(amount, unit.name);
  const castingWithTrigger = trigger ? `${castingBase}, ${trigger}` : castingBase;
  const castingTime = [
    castingWithTrigger,
    ...(power.ritual && words.ritual ? [words.ritual] : []),
  ].join(" or ");

  const area = power.area && areaText(power.area, units.distance);
  // 150 ft, or 500 mi in the long distance unit
  const rangeUnit = power.range.unit === "longDistance" ? units.longDistance : units.distance;
  const rangeBase =
    power.range.type === "distance" ? `${power.range.distance} ${rangeUnit?.abbreviation ?? ""}`.trim() : RANGE_WORDS[power.range.type];
  const range = area ? `${rangeBase} (${area})` : rangeBase;

  const components = power.components
    .map((use) => {
      if (typeof use === "string") return use;
      const parts = [
        use.details,
        use.cost && `worth ${formatPrice(use.cost, gameplay)}`,
        use.consumed && `which the ${words.lower(words.power)} consumes`,
      ].filter(Boolean);
      return parts.length ? `${use.component.abbreviation} (${parts.join(", ")})` : use.component.abbreviation;
    })
    .join(", ");

  const { duration } = power;
  const durationBase =
    duration.type === "instantaneous"
      ? "Instantaneous"
      : duration.type === "untilDispelled"
        ? "Until dispelled"
        : duration.type === "special"
          ? "Special"
          : amountOf(duration.amount ?? 1, duration.unit?.name ?? "");
  const concentrating = duration.concentration && words.concentration;
  const durationText = concentrating
    ? `${words.concentration}, ${duration.type === "time" ? `up to ${durationBase}` : words.lower(durationBase)}`
    : durationBase;

  return {
    tierCategory,
    /** "Level 3 Evocation (Sorcerer, Wizard)" */
    tierLine: roles.length ? `${tierCategory} (${roles.join(", ")})` : tierCategory,
    castingTime,
    /** The casting time without the ritual alternative (tables mark rituals) */
    castingTimeOnly: castingWithTrigger,
    range,
    components,
    duration: durationText,
    concentrating: !!concentrating,
    /** "At Higher Levels" */
    higherTiersTitle: `At Higher ${pluralOf(power.powerSystem.labels.tier)}`,
    /** "Cantrip Upgrade" */
    tierZeroUpgradeTitle: `${words.tierName(0)} Upgrade`,
    /** One-letter markers for tables: "R" (ritual), "C" (concentration) */
    ritualMarker: words.ritual.charAt(0),
    concentrationMarker: words.concentration.charAt(0),
  };
};

export type PowerText = ReturnType<typeof powerText>;
