import {
  RaceLineageOptionType,
  RaceLineageType,
  RaceMovementType,
  RaceSizeType,
  RaceTraitType,
  RaceType,
  SystemListItemType,
  SystemUnit,
} from "@mod20/types";
import { hasText } from "./htmlUtils";
import { spaceText } from "./sizeText";
import { formatProficiencyGrant } from "./proficiencyUtils";
import { joinNames } from "./joinNames";
import { formatFeatureUses } from "./featureUtils";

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
    backgroundImage: race.backgroundImageId ? race.backgroundImage : parent.backgroundImage,
    characterSheets: list(race.characterSheets ?? [], parent.characterSheets ?? []),
    parentTraits: parent.traits.filter((link) => !hidden.has(link.trait.id)),
  };
};

/**
 * Size choices: "Medium or Small", the space they occupy ("5 by 5 feet",
 * each different space once, in the sizes' order), and the size's
 * description, if any
 */
export const formatSize = (
  size: RaceSizeType,
  distanceUnit: Pick<SystemUnit, "name" | "plural">,
): { options: string; space?: string; description?: string } => {
  const spaces = [
    ...new Set(
      size.options
        .filter((option) => option.space !== undefined)
        .map((option) => spaceText(option.space as number, distanceUnit)),
    ),
  ];
  return {
    options: joinNames(size.options.map((option) => option.name), "or"),
    space: spaces.length ? joinNames(spaces, "or") : undefined,
    description: size.description || undefined,
  };
};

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
  // What the system calls a condition ("Condition Advantages")
  conditionLabel: string,
): Array<{ label: string; items: Array<{ item: SystemListItemType; note?: string }> }> =>
  [
    { label: "Resistances", items: race.resistances.map(({ damageType, note }) => ({ item: damageType, note })) },
    { label: "Immunities", items: race.immunities.map(({ damageType, note }) => ({ item: damageType, note })) },
    { label: "Vulnerabilities", items: race.vulnerabilities.map(({ damageType, note }) => ({ item: damageType, note })) },
    { label: `${conditionLabel} Advantages`, items: race.conditionAdvantages.map(({ condition, note }) => ({ item: condition, note })) },
    { label: `${conditionLabel} Immunities`, items: race.conditionImmunities.map(({ condition, note }) => ({ item: condition, note })) },
  ].filter(({ items }) => items.length > 0);

/**
 * Every proficiency the race's traits grant, one line per grant
 */
export const formatProficiencies = (traits: RaceTraitType[]): string[] =>
  traits.flatMap((link) => link.proficiencies.map(formatProficiencyGrant));

/**
 * Badges for a trait card: "Level 3", and its uses as a feature words them
 * ("Uses: Your Proficiency Bonus. Regain all on a Long Rest."). A race has no
 * class table, so no amount names a column.
 */
export const formatTraitBadges = ({ level, uses }: Pick<RaceTraitType, "level" | "uses">): string[] => [
  ...(level ? [`Level ${level}`] : []),
  ...(uses ? [formatFeatureUses(uses, [])] : []),
];

/**
 * The columns a lineage table adds for its options' mechanics, only for the
 * kinds some option has: "Resistance" (Acid), "Senses" (Darkvision 120 ft),
 * "Speed" (35 ft) and "Proficiencies". An option's sense or speed replaces
 * the race's own of the same type. Empty cells are "".
 */
export const lineageEffectColumns = (
  lineage: RaceLineageType,
): Array<{ label: string; cell: (option: RaceLineageOptionType) => string }> =>
  [
    {
      label: "Resistance",
      cell: (option: RaceLineageOptionType) => joinNames(option.resistances.map((entry) => entry.damageType.name), "and"),
    },
    {
      label: "Senses",
      cell: (option: RaceLineageOptionType) =>
        option.senses.map(({ sense, range, note }) => `${sense.name} ${range} ft${note ? ` (${note})` : ""}`).join(", "),
    },
    { label: "Speed", cell: (option: RaceLineageOptionType) => formatSpeed(option.movement) },
    {
      label: "Proficiencies",
      cell: (option: RaceLineageOptionType) => option.proficiencies.map(formatProficiencyGrant).join("; "),
    },
  ].filter(({ cell }) => lineage.options.some((option) => cell(option)));

/**
 * The abilities a lineage's spellcasting ability is picked from:
 * "Intelligence, Wisdom or Charisma"; "" when it lists none
 */
export const formatLineageCastingAbilities = (lineage: RaceLineageType): string =>
  joinNames(
    lineage.castingAbilities.map((ability) => ability.name),
    "or",
  );
