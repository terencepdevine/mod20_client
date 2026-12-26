import { SystemGameplay, SystemType } from "@mod20/types";
import { getLabel } from "./systemLabels";

/** The average of a die, as 5e takes it instead of a roll: half the die plus 1 (d8: 5) */
export const averageOfDie = (die: number): number => Math.floor(die / 2) + 1;

/**
 * How a role's hit points read, from the system's hit point rules, hit
 * point ability and labels:
 * - die: "D10 per Barbarian level"
 * - firstLevel: "10 + your Constitution modifier" (max), "6 + ..." (average) or "1d10 + ..." (roll)
 * - perLevel: "1d10 + your Constitution modifier, or 6 + your Constitution
 *   modifier" (either), one of them, or the fixed amount
 * - the labels: "Hit Points", "Hit Point Die", "Level"
 */
export const hitPointsText = (
  role: { name: string; hitDie: number },
  system: Pick<SystemType, "labels"> & { gameplay: Pick<SystemGameplay, "hitPoints" | "hitPointAbility"> },
) => {
  const { hitDie } = role;
  const { hitPoints, hitPointAbility } = system.gameplay;
  const plus = hitPointAbility ? ` + your ${hitPointAbility.name} modifier` : "";
  const roll = `1d${hitDie}${plus}`;
  const average = `${averageOfDie(hitDie)}${plus}`;
  const level = getLabel(system, "level");
  const levelLower = getLabel(system, "level", { lowercase: true });

  const firstLevel = { max: `${hitDie}${plus}`, average, roll }[hitPoints.firstLevel];
  const perLevel =
    hitPoints.perLevelFixed !== undefined
      ? `${hitPoints.perLevelFixed}${plus}`
      : { average, roll, either: `${roll}, or ${average}` }[hitPoints.perLevel];

  return {
    hitPointsLabel: getLabel(system, "hitPoints", { plural: true }),
    dieLabel: getLabel(system, "hitDie"),
    die: `D${hitDie} per ${role.name} ${levelLower}`,
    firstLevelLabel: `${getLabel(system, "hitPoints", { plural: true })} at ${level} 1`,
    firstLevel,
    perLevelLabel: `${getLabel(system, "hitPoints", { plural: true })} per ${level} after 1`,
    perLevel,
  };
};
