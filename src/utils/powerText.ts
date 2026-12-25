import { PowerComponentSummary, PowerComponentUse, PowerRange, SystemGameplay, TimeUnitKind } from "@mod20/types";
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
  castingTime: { amount: number; unit: { name: string; timeKind?: TimeUnitKind }; reactionTrigger?: string };
  ritual: boolean;
  area?: { size: number; shape: { name: string } };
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

/**
 * A power's lines as 2024 spells word them, every word from its power
 * system's labels: "Level 3 Evocation (Sorcerer, Wizard)", "Evocation
 * Cantrip", "Action or Ritual", "150 ft (20-ft Sphere)", "V, S, M (a ball of
 * bat guano)", "Concentration, up to 1 Minute"
 */
export const powerText = (power: PowerTextSource, words: CastingLabels, gameplay: Gameplay) => {
  const distance = gameplay.units.distance.abbreviation;
  const category = power.category?.name;
  const tierName = words.tierName(power.tier);
  const roles = power.roles.map((role) => (typeof role === "string" ? role : role.name));

  /** "Level 3 Evocation" or "Evocation Cantrip"; no category: "Level 3" */
  const tierCategory =
    power.tier === 0 ? [category, tierName].filter(Boolean).join(" ") : [tierName, category].filter(Boolean).join(" ");

  const { amount, unit, reactionTrigger } = power.castingTime;
  // One action or reaction reads as the unit alone: "Action", "Reaction"
  const castingBase = amount === 1 && unit.timeKind !== "length" ? unit.name : amountOf(amount, unit.name);
  const castingWithTrigger = reactionTrigger ? `${castingBase}, ${reactionTrigger}` : castingBase;
  const castingTime = [
    castingWithTrigger,
    ...(power.ritual && words.ritual ? [words.ritual] : []),
  ].join(" or ");

  const area = power.area && `${power.area.size}-${distance} ${power.area.shape.name}`;
  const rangeBase =
    power.range.type === "distance" ? `${power.range.distance} ${distance}` : RANGE_WORDS[power.range.type];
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
