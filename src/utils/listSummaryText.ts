import { RaceListSummary, RoleListSummary } from "@mod20/types";
import { formatPrimaryAbilities } from "./roleUtils";

/** A race summary in a line, for cards: "Humanoid, Medium or Small" */
export const formatRaceSummary = (race: RaceListSummary): string =>
  [race.creatureType.name, race.sizes.map((size) => size.name).join(" or ")].filter(Boolean).join(", ");

/** A role summary in a line, for cards: "d10 Hit Die, Strength or Dexterity" */
export const formatRoleSummary = (role: RoleListSummary): string =>
  [`d${role.hitDie} Hit Die`, formatPrimaryAbilities(role)].filter(Boolean).join(", ");
