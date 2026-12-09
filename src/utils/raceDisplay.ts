import {
  ProficiencyGrantType,
  RaceMovementType,
  RaceSizeType,
  RaceTraitLink,
  RaceTraitType,
  RaceType,
  SystemListItemType,
  TraitRecharge,
} from "@mod20/types";
import { hasText } from "./htmlUtils";
import { PROFICIENCY_CATEGORY_META } from "./proficiencyUtils";

/**
 * A race as the race page shows it. For a subrace, fields it leaves empty
 * show its parent's; traits is its own traits, and parentTraits the parent's
 * traits it shows (all but hiddenParentTraits). For a base race, parentTraits
 * is empty.
 */
export interface ResolvedRace extends RaceType {
  parentTraits: RaceTraitType[];
}

/**
 * Applies subrace inheritance: each field the subrace leaves empty shows the
 * parent's value. Defenses are inherited as groups (damage; conditions), so a
 * subrace never mixes its own and its parent's.
 */
export const resolveRaceWithParent = (
  race: RaceType,
  parent?: RaceType | null,
): ResolvedRace => {
  if (!race.parentRace || !parent) return { ...race, parentTraits: [] };

  const hidden = new Set(race.hiddenParentTraits);
  const text = (own?: string, inherited?: string) => (hasText(own) ? own : inherited);
  const list = <T,>(own: T[], inherited: T[]) => (own.length ? own : inherited);
  const damageDefenses =
    race.resistances.length || race.immunities.length || race.vulnerabilities.length
      ? race
      : parent;
  const conditionDefenses =
    race.conditionAdvantages.length || race.conditionImmunities.length ? race : parent;

  return {
    ...race,
    introduction: text(race.introduction, parent.introduction),
    features_description: text(race.features_description, parent.features_description),
    size: race.size.options.length || race.size.description ? race.size : parent.size,
    movement: list(race.movement, parent.movement),
    senses: list(race.senses, parent.senses),
    resistances: damageDefenses.resistances,
    immunities: damageDefenses.immunities,
    vulnerabilities: damageDefenses.vulnerabilities,
    conditionAdvantages: conditionDefenses.conditionAdvantages,
    conditionImmunities: conditionDefenses.conditionImmunities,
    lineages: list(race.lineages, parent.lineages),
    lore: list(race.lore, parent.lore),
    images: list(race.images ?? [], parent.images ?? []),
    backgroundImageId: race.backgroundImageId || parent.backgroundImageId,
    characterSheets: list(race.characterSheets ?? [], parent.characterSheets ?? []),
    parentTraits: parent.traits.filter((link) => !hidden.has(link.trait.id)),
  };
};

// "A", "A and B", "A, B and C" (or "or")
export const joinNames = (names: string[], conjunction: "and" | "or"): string =>
  names.length > 1
    ? `${names.slice(0, -1).join(", ")} ${conjunction} ${names[names.length - 1]}`
    : names.join("");

/**
 * Size choices: "Medium or Small", plus the size's description, if any
 */
export const formatSize = (
  size: RaceSizeType,
): { options: string; description?: string } => ({
  options: joinNames(size.options.map((option) => option.name), "or"),
  description: size.description || undefined,
});

// How a movement type reads as a speed: the default type (Walk in 5e) is
// "Speed", others "Climb Speed"
const speedName = (type: SystemListItemType): string =>
  type.isDefault ? "Speed" : `${type.name} Speed`;

/**
 * A race's movement in order: "30 ft, Climb 30 ft, Fly equal to your Speed".
 * The default type is the number alone; notes follow in parentheses.
 */
export const formatSpeed = (movement: RaceMovementType[]): string => {
  const ordered = [...movement].sort((a, b) => a.order - b.order);
  return ordered
    .map((entry) => {
      let text: string;
      if (entry.speed != null) {
        text = entry.movementType.isDefault
          ? `${entry.speed} ft`
          : `${entry.movementType.name} ${entry.speed} ft`;
      } else {
        const target = ordered.find(
          (other) => other.movementType.id === entry.equalTo,
        )?.movementType;
        text = `${entry.movementType.name} equal to your ${target ? speedName(target) : "Speed"}`;
      }
      return entry.note ? `${text} (${entry.note})` : text;
    })
    .join(", ");
};

/**
 * Senses for "Darkvision 60 ft (note)": the shared sense (its name and rules)
 * and the race's own detail, "60 ft (note)"
 */
export const formatSenses = (
  race: RaceType,
): Array<{ sense: SystemListItemType; detail: string }> =>
  race.senses.map(({ sense, range, note }) => ({
    sense,
    detail: `${range} ft${note ? ` (${note})` : ""}`,
  }));

/**
 * Damage and condition defenses, one row per list that has entries:
 * { label: "Resistances", items: [{ item: Fire, note: "innate" }] }
 */
export const formatDefenses = (
  race: RaceType,
): Array<{ label: string; items: Array<{ item: SystemListItemType; note?: string }> }> =>
  [
    { label: "Resistances", items: race.resistances.map(({ damageType, note }) => ({ item: damageType, note })) },
    { label: "Immunities", items: race.immunities.map(({ damageType, note }) => ({ item: damageType, note })) },
    { label: "Vulnerabilities", items: race.vulnerabilities.map(({ damageType, note }) => ({ item: damageType, note })) },
    { label: "Condition Advantages", items: race.conditionAdvantages.map(({ condition, note }) => ({ item: condition, note })) },
    { label: "Condition Immunities", items: race.conditionImmunities.map(({ condition, note }) => ({ item: condition, note })) },
  ].filter(({ items }) => items.length > 0);

// One grant: "Light Armor, Medium Armor", "Choose 1: Insight, Perception or
// Survival", or "Choose 1 skill"
const formatGrant = (grant: ProficiencyGrantType): string => {
  const names = grant.options.map((option) => option.name);
  if (grant.type === "fixed") return names.join(", ");
  if (names.length) return `Choose ${grant.count}: ${joinNames(names, "or")}`;
  const { one, many } = PROFICIENCY_CATEGORY_META[grant.category];
  return `Choose ${grant.count} ${grant.count === 1 ? one : many}`;
};

/**
 * Every proficiency the race's traits grant, one line per grant
 */
export const formatProficiencies = (traits: RaceTraitType[]): string[] =>
  traits.flatMap((link) => link.proficiencies.map(formatGrant));

const RECHARGE_LABELS: Record<TraitRecharge, string> = {
  shortRest: "Short Rest",
  longRest: "Long Rest",
};

/**
 * Badges for a trait card: "Level 3", "Uses: 2 / Short Rest",
 * "Uses: Proficiency Bonus / Long Rest"
 */
export const formatTraitBadges = ({ level, uses }: RaceTraitLink): string[] => [
  ...(level ? [`Level ${level}`] : []),
  ...(uses
    ? [
        `Uses: ${uses.amount === "proficiencyBonus" ? "Proficiency Bonus" : uses.amount} / ${RECHARGE_LABELS[uses.recharge]}`,
      ]
    : []),
];
