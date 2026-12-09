import { SelectOption } from "../components/Select/Select";
import {
  RaceTraitLink,
  RaceType,
  SystemListItemType,
  TraitRecharge,
} from "@mod20/types";
import { hasText } from "./htmlUtils";

const RECHARGE_LABELS: Record<TraitRecharge, string> = {
  shortRest: "Short Rest",
  longRest: "Long Rest",
};

/**
 * A trait's level and uses as prose, e.g. "Gained at level 3 · 2 uses per Long Rest"
 * or "Proficiency Bonus uses per Short Rest". Empty when the trait has neither.
 */
export const formatTraitMechanics = ({ level, uses }: RaceTraitLink): string => {
  const parts: string[] = [];
  if (level && level > 1) parts.push(`Gained at level ${level}`);
  if (uses) {
    const amount =
      uses.amount === "proficiencyBonus"
        ? "Proficiency Bonus uses"
        : `${uses.amount} ${uses.amount === 1 ? "use" : "uses"}`;
    parts.push(`${amount} per ${RECHARGE_LABELS[uses.recharge]}`);
  }
  return parts.join(" · ");
};

// Creature type new races start with (slug in the system's creature-types list)
export const DEFAULT_CREATURE_TYPE_SLUG = "humanoid";

/**
 * Size choices as prose: "Medium", "Medium or Small", "Tiny, Small or Medium"
 */
export const formatSizeOptions = (options: SystemListItemType[]): string => {
  const names = options.map((option) => option.name);
  return names.length > 1
    ? `${names.slice(0, -1).join(", ")} or ${names[names.length - 1]}`
    : names.join("");
};

/**
 * What a subrace page shows: any field the subrace leaves empty shows its
 * parent's value, and its traits are the parent's traits (minus the ones it
 * hides) followed by its own. A race without a parent is returned as-is.
 */
export const getRaceWithInheritance = (
  race: RaceType,
  parent?: RaceType | null,
): RaceType => {
  if (!race.parentRace || !parent) return race;

  const hidden = new Set(race.hiddenParentTraits);
  const text = (own?: string, inherited?: string) =>
    hasText(own) ? own : inherited;
  const list = <T,>(own?: T[], inherited?: T[]) =>
    own?.length ? own : inherited;
  const damageDefenses =
    race.resistances.length || race.immunities.length || race.vulnerabilities.length
      ? race
      : parent;
  const conditionDefenses =
    race.conditionAdvantages.length || race.conditionImmunities.length
      ? race
      : parent;

  return {
    ...race,
    introduction: text(race.introduction, parent.introduction),
    features_description: text(
      race.features_description,
      parent.features_description,
    ),
    speedWalking: race.speedWalking ?? parent.speedWalking,
    speedFlying: race.speedFlying ?? parent.speedFlying,
    speedSwimming: race.speedSwimming ?? parent.speedSwimming,
    speedClimbing: race.speedClimbing ?? parent.speedClimbing,
    speedBurrowing: race.speedBurrowing ?? parent.speedBurrowing,
    size:
      race.size.options.length || race.size.description
        ? race.size
        : parent.size,
    lore: list(race.lore, parent.lore) ?? [],
    images: list(race.images, parent.images),
    backgroundImageId: race.backgroundImageId || parent.backgroundImageId,
    characterSheets: list(race.characterSheets, parent.characterSheets),
    senses: list(race.senses, parent.senses) ?? [],
    // Defenses are inherited as groups, so a subrace never mixes its own
    // Fire immunity with its parent's Fire resistance
    resistances: damageDefenses.resistances,
    immunities: damageDefenses.immunities,
    vulnerabilities: damageDefenses.vulnerabilities,
    conditionAdvantages: conditionDefenses.conditionAdvantages,
    conditionImmunities: conditionDefenses.conditionImmunities,
    traits: [
      ...parent.traits.filter((link) => !hidden.has(link.trait.id)),
      ...race.traits,
    ],
  };
};

/**
 * Races grouped for listing: each base race followed by its subraces
 * (alphabetical within each level)
 */
export const groupRacesWithSubraces = (
  races: RaceType[],
): Array<{ race: RaceType; subraces: RaceType[] }> => {
  const byName = (a: RaceType, b: RaceType) => a.name.localeCompare(b.name);
  return races
    .filter((race) => !race.parentRace)
    .sort(byName)
    .map((race) => ({
      race,
      subraces: races
        .filter((subrace) => subrace.parentRace?.id === race.id)
        .sort(byName),
    }));
};

/**
 * Merges race data with local image changes for display
 */
export const mergeRaceWithLocalChanges = (
  race: any,
  localImageChanges: {
    backgroundImageId?: string | null;
    images?: Array<{ imageId: string; orderby: number }>;
  }
) => {
  if (!race) return null;

  return {
    ...race,
    ...localImageChanges,
  };
};

/**
 * Creates select options for parent race dropdown
 * Only includes base races (no parent) and excludes current race
 */
export const createParentRaceOptions = (
  races: RaceType[],
  currentRaceId?: string
): SelectOption[] => {
  const baseRaces = races.filter(
    (race) => !race.parentRace && race.id !== currentRaceId
  );

  return [
    { value: "", label: "No parent race (this is a base race)" },
    ...baseRaces.map((race) => ({
      value: race.id,
      label: race.name,
    })),
  ];
};