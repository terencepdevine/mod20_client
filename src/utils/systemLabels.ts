import { SystemEntityLabel, SystemType } from "@mod20/types";

export interface LabelOptions {
  plural?: boolean; // "Races" instead of "Race"
  lowercase?: boolean; // "race" for use inside sentences
  sub?: boolean; // "Subrace": "Sub" plus the lowercased label ("Subspecies")
}

// A plural from a singular: add "s", unless it already ends in "s"
// ("Ancestry" -> "Ancestrys"; set the plural for irregular words)
const derivePlural = (singular: string): string =>
  /s$/i.test(singular) ? singular : `${singular}s`;

/**
 * An entity's display name: the system's label, or the default. Only the
 * singular set means a derived plural; nothing set means the default pair.
 */
const getEntityLabel = (
  label: SystemEntityLabel | undefined,
  defaults: Required<SystemEntityLabel>,
  { plural = false, lowercase = false, sub = false }: LabelOptions,
): string => {
  const singular = label?.singular || defaults.singular;
  const plurals =
    label?.plural || (label?.singular ? derivePlural(label.singular) : defaults.plural);
  const name = plural ? plurals : singular;
  const withSub = sub ? `Sub${name.toLowerCase()}` : name;
  return lowercase ? withSub.toLowerCase() : withSub;
};

const RACE_DEFAULTS = { singular: "Race", plural: "Races" };
const ROLE_DEFAULTS = { singular: "Role", plural: "Roles" };
const SUBROLE_DEFAULTS = { singular: "Subrole", plural: "Subroles" };
const EQUIPMENT_DEFAULTS = { singular: "Equipment", plural: "Equipment" };
const FEAT_DEFAULTS = { singular: "Feat", plural: "Feats" };
const BACKGROUND_DEFAULTS = { singular: "Background", plural: "Backgrounds" };

/**
 * What a system calls races, for display only (code, routes and data keep
 * "race"): e.g. "Species", "Ancestry" or the default "Race".
 */
export const getRaceLabel = (
  system: Pick<SystemType, "labels"> | null | undefined,
  options: LabelOptions = {},
): string => getEntityLabel(system?.labels?.race, RACE_DEFAULTS, options);

/**
 * What a system calls roles, for display only (code, routes and data keep
 * "role"): e.g. "Class", "Calling" or the default "Role".
 */
export const getRoleLabel = (
  system: Pick<SystemType, "labels"> | null | undefined,
  options: LabelOptions = {},
): string => getEntityLabel(system?.labels?.role, ROLE_DEFAULTS, options);

/**
 * What a system calls subroles (e.g. "Subclass"), with the default "Subrole".
 */
export const getSubroleLabel = (
  system: Pick<SystemType, "labels"> | null | undefined,
  options: LabelOptions = {},
): string => getEntityLabel(system?.labels?.subrole, SUBROLE_DEFAULTS, options);

/**
 * What a system calls equipment (e.g. "Gear" in a sci-fi system), with the
 * default "Equipment" for both forms.
 */
export const getEquipmentLabel = (
  system: Pick<SystemType, "labels"> | null | undefined,
  options: LabelOptions = {},
): string => getEntityLabel(system?.labels?.equipment, EQUIPMENT_DEFAULTS, options);

/**
 * What a system calls feats (e.g. "Talent"), with the default "Feat".
 */
export const getFeatLabel = (
  system: Pick<SystemType, "labels"> | null | undefined,
  options: LabelOptions = {},
): string => getEntityLabel(system?.labels?.feat, FEAT_DEFAULTS, options);

/**
 * What a system calls backgrounds (e.g. "Origin" in a sci-fi system), with
 * the default "Background".
 */
export const getBackgroundLabel = (
  system: Pick<SystemType, "labels"> | null | undefined,
  options: LabelOptions = {},
): string => getEntityLabel(system?.labels?.background, BACKGROUND_DEFAULTS, options);
