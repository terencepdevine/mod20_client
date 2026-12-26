import { LabelledEntity, SystemType } from "@mod20/types";
// The shared defaults and plural rule (runtime code in mod20_types), so the
// client and API can't differ
import { entityLabel } from "@mod20/types/src/SystemLabels";

export interface LabelOptions {
  plural?: boolean; // "Races" instead of "Race"
  lowercase?: boolean; // "race" for use inside sentences
  sub?: boolean; // "Subrace": "Sub" plus the lowercased label ("Subspecies")
}

type LabelSource = Pick<SystemType, "labels"> | null | undefined;

/**
 * What a system calls one kind of thing, for display only (code, routes and
 * data keep the built-in names): the system's label, or the shared default.
 * getLabel(system, "hitPoints") is "Hit Points"... or "Stamina".
 */
export const getLabel = (
  system: LabelSource,
  entity: LabelledEntity,
  { plural = false, lowercase = false, sub = false }: LabelOptions = {},
): string => {
  const name = entityLabel(system?.labels, entity, plural);
  const withSub = sub ? `Sub${name.toLowerCase()}` : name;
  return lowercase ? withSub.toLowerCase() : withSub;
};

/** What a system calls races: "Species", "Ancestry" or the default "Race" */
export const getRaceLabel = (system: LabelSource, options: LabelOptions = {}): string => getLabel(system, "race", options);

/** What a system calls roles: "Class", "Calling" or the default "Role" */
export const getRoleLabel = (system: LabelSource, options: LabelOptions = {}): string => getLabel(system, "role", options);

/** What a system calls subroles: "Subclass" or the default "Subrole" */
export const getSubroleLabel = (system: LabelSource, options: LabelOptions = {}): string =>
  getLabel(system, "subrole", options);

/** What a system calls equipment: "Gear" or the default "Equipment" */
export const getEquipmentLabel = (system: LabelSource, options: LabelOptions = {}): string =>
  getLabel(system, "equipment", options);

/** What a system calls feats: "Talent" or the default "Feat" */
export const getFeatLabel = (system: LabelSource, options: LabelOptions = {}): string => getLabel(system, "feat", options);

/** What a system calls backgrounds: "Origin" or the default "Background" */
export const getBackgroundLabel = (system: LabelSource, options: LabelOptions = {}): string =>
  getLabel(system, "background", options);
