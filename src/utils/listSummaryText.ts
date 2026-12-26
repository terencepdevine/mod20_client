import { RaceListSummary, RoleListSummary, SystemType } from "@mod20/types";
import { getLabel } from "./systemLabels";
import { formatPrimaryAbilities } from "./roleUtils";

/** A race summary in a line, for cards: "Humanoid, Medium or Small" */
export const formatRaceSummary = (race: RaceListSummary): string =>
  [race.creatureType.name, race.sizes.map((size) => size.name).join(" or ")].filter(Boolean).join(", ");

/** A role summary in a line, for cards: "d10 Hit Point Die, Strength or Dexterity" */
export const formatRoleSummary = (role: RoleListSummary, system: Pick<SystemType, "labels">): string =>
  [`d${role.hitDie} ${getLabel(system, "hitDie")}`, formatPrimaryAbilities(role)].filter(Boolean).join(", ");
