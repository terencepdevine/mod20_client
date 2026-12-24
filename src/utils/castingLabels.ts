import {
  PowerCastingChange,
  PowerSystemLabels,
  PowerSystemRules,
  ResourceRecharge,
  ResourceTable,
  ResourceTableKind,
} from "@mod20/types";

/** What castingLabels needs of a power system: its name, words and rules */
export interface CastingLabelSource {
  name: string;
  labels: PowerSystemLabels;
  rules: PowerSystemRules;
}

// A plural from a singular: add "s", unless it already ends in "s"
export const pluralOf = (word: string) => (/s$/i.test(word) ? word : `${word}s`);

const lower = (text: string) => text.toLowerCase();

const RECHARGE: Record<ResourceRecharge, string> = {
  shortRest: "a Short or Long Rest",
  longRest: "a Long Rest",
};

const CHANGE_WHEN: Record<PowerCastingChange["when"], string> = {
  shortRest: "When you finish a Short or Long Rest",
  longRest: "When you finish a Long Rest",
  levelUp: "Whenever you gain a level",
};

/**
 * Every word a power system uses, built from its labels, so components word
 * casting the same way. Nothing here says "Spell": a power system called
 * Hacking with "Program" powers and "Clearance" tiers reads "Clearance 2
 * Programs", "Program Slots", "Program save DC".
 */
export const castingLabels = (powerSystem: CastingLabelSource) => {
  const { labels, rules } = powerSystem;
  const power = labels.power.singular;
  const powers = labels.power.plural;

  return {
    name: powerSystem.name,
    power,
    powers,
    hasTierZero: !!labels.tierZero,
    /** "Cantrip" (tier 0) or "Level 3" */
    tierName: (tier: number) => (tier === 0 ? (labels.tierZero ?? `${labels.tier} 0`) : `${labels.tier} ${tier}`),
    /** "Cantrips"; empty when the power system has no tier 0 */
    tierZeroPlural: labels.tierZero ? pluralOf(labels.tierZero) : "",
    /** "Prepared Spells" */
    preparedPowers: `${labels.prepared} ${powers}`,
    /** "Spell Slots" for slots and single-tier tables, the unit for pools and capacity ("RAM") */
    resourceName: (table: Pick<ResourceTable, "kind"> & { unit?: string }) =>
      table.kind === "slots" || table.kind === "singleTier" ? `${power} Slots` : (table.unit ?? powers),
    /** Column headers of a table's kind: "Level 1" ..., or "Slots" and "Level", or the unit */
    columns: (kind: ResourceTableKind, maxTier: number, unit = "") => {
      switch (kind) {
        case "slots":
          return Array.from({ length: maxTier }, (_, tier) => `${labels.tier} ${tier + 1}`);
        case "singleTier":
          return [`${power} Slots`, `Slot ${labels.tier}`];
        case "pool":
          return [unit || powers];
        case "capacity":
          return [unit || powers];
      }
    },
    recharge: (recharge: ResourceRecharge) => RECHARGE[recharge],
    changeWhen: (when: PowerCastingChange["when"]) => CHANGE_WHEN[when],
    /** "Spell save DC", "Spell attack modifier", "Spellcasting Ability" */
    saveDC: `${power} save DC`,
    attack: `${power} attack modifier`,
    castingAbility: `${powerSystem.name} Ability`,
    ritual: rules.ritual.enabled ? rules.ritual.label : "",
    rituals: rules.ritual.enabled ? pluralOf(rules.ritual.label) : "",
    concentration: rules.concentration.enabled ? rules.concentration.label : "",
    focus: rules.focus.enabled ? labels.focus : "",
    book: rules.book.enabled ? labels.book : "",
    lower,
  };
};

export type CastingLabels = ReturnType<typeof castingLabels>;
