import { SelectOption } from "../components/Select/Select";
import { RaceListSummary } from "@mod20/types";

// Creature type new races start with (slug in the system's creature-types list)
export const DEFAULT_CREATURE_TYPE_SLUG = "humanoid";

/**
 * Races grouped for listing: each base race followed by its subraces
 * (alphabetical within each level)
 */
export const groupRacesWithSubraces = (
  races: RaceListSummary[],
): Array<{ race: RaceListSummary; subraces: RaceListSummary[] }> => {
  const byName = (a: RaceListSummary, b: RaceListSummary) => a.name.localeCompare(b.name);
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
export const mergeRaceWithLocalChanges = <TRace extends object>(
  race: TRace | null | undefined,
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
  races: RaceListSummary[],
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