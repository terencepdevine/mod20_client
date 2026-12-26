import {
  SystemGameplayInput,
  SystemHitPoints,
  SystemType,
  RoleType,
  RoleInput,
  RolePrimaryAbilities,
  RaceType,
  RaceInput,
  RaceSenseInput,
  RaceSenseType,
  RaceTraitInput,
  RaceTraitType,
  RaceLineageInput,
  RaceLineageLevel,
  RaceMovementInput,
  RaceMovementType,
  RaceLineageType,
  ProficiencyCategory,
  ProficiencyGrantInput,
  ProficiencyGrantType,
  FeatureChoiceInput,
  FeatureChoiceType,
  FeatureUsesInput,
  FeatureUsesType,
  RoleColumnFormat,
  ScalingAmountInput,
  ScalingAmountKind,
  ScalingAmountPart,
  ScalingAmountRounding,
  ScalingAmountType,
  AbilityType as ScalingAbility,
  TraitType,
  LanguageType,
  SystemGameplay,
  SubroleInput,
  SubroleRoleSummary,
  SystemCurrencyInput,
  SystemUnit,
  SystemUnits,
  SystemUnitsInput,
  SubroleType,
  FeatureWeaponMasteryInput,
  FeatureWeaponMasteryType,
  WeaponKind,
  FeatGrantInput,
  FeatGrantType,
} from "@mod20/types";
import { hasText } from "../utils/htmlUtils";
import { LABELLED_ENTITIES } from "@mod20/types/src/SystemLabels";
import { newDraftKey } from "../utils/draftKey";
import {
  createStartingEquipmentFormData,
  StartingEquipmentFormData,
  startingEquipmentFormToInput,
} from "./startingEquipmentForm";
import { CastingFormData, castingFormToInput, castingToFormData } from "./castingForm";
import { PowerGrantFormData, powerGrantToFormData, powerGrantToInput } from "./powerGrantForm";

// =============================================================================
// FORM DATA TYPES
// =============================================================================

/**
 * Form representation of a Language
 * Differs from LanguageType because:
 * - id is optional (new languages don't have IDs until saved)
 * - key is its id once saved, a draft key until then: starting languages
 *   in the same save can grant a new language by it
 * - system is omitted (inherited from parent System)
 */
export type LanguageFormData = Omit<LanguageType, 'id' | 'system' | 'slug' | 'createdAt' | 'updatedAt'> & {
  id?: string;
  key: string;
};

/**
 * Form representation of SystemGameplay
 * Uses the form type for languages. Abilities and skills are edited on their
 * own pages (AbilityListForm, SkillListForm), not in the system form.
 */
export interface SystemGameplayFormData {
  maxLevel?: number; // 1 to 100; lowering it trims proficiencyBonus
  languages?: LanguageFormData[];
  // One bonus per level (index = level - 1)
  proficiencyBonus?: SystemGameplay["proficiencyBonus"];
  // Ability id; "" for none
  hitPointAbility?: string;
  // The die sizes, as typed: "4, 6, 8, 10, 12"
  hitDice?: string;
  // perLevelFixed as typed: "" for none (sent as null)
  hitPoints?: Omit<SystemHitPoints, "perLevelFixed"> & { perLevelFixed: string };
  multiclassing?: SystemGameplay["multiclassing"];
  // Sent as they are: ids keep currencies, one row is the display currency
  currencies?: SystemCurrencyInput[];
  units?: SystemUnitsFormData;
  // Language grants only; systemFormToSaveData converts them
  startingLanguages?: ProficiencyGrantFormData[];
}

/**
 * The units in the system form. The long distance unit can be turned off
 * (sent as null); its perDistance is a text field.
 */
export interface SystemUnitsFormData {
  distance: SystemUnit;
  weight: SystemUnit;
  hasLongDistance: boolean;
  longDistance: SystemUnit & { perDistance: string };
}

// The 5e long distance unit, offered when a system has none
const MILE = { name: "mile", plural: "miles", abbreviation: "mi", perDistance: "5280" };

export const unitsToFormData = (units: SystemUnits): SystemUnitsFormData => ({
  distance: units.distance,
  weight: units.weight,
  hasLongDistance: !!units.longDistance,
  longDistance: units.longDistance ? { ...units.longDistance, perDistance: String(units.longDistance.perDistance) } : MILE,
});

export const unitsFormToInput = ({ distance, weight, hasLongDistance, longDistance }: SystemUnitsFormData): SystemUnitsInput => ({
  distance,
  weight,
  longDistance: hasLongDistance ? { ...longDistance, perDistance: Number(longDistance.perDistance) } : null,
});

/**
 * Form data for System admin components
 * Uses form-specific types for nested arrays that differ from API representation
 */
// The system's character data (roles, races) is edited on its own pages, not here
export type SystemFormData = Omit<Partial<SystemType>, 'gameplay'> & {
  gameplay?: SystemGameplayFormData;
};

/**
 * What a system create or update sends: the form data, with the starting
 * languages as ProficiencyGrantInput
 */
/** Hit dice as typed ("4, 6, 8" or "d4 d6 d8") as numbers, in the order typed */
export const parseHitDiceText = (text: string): number[] =>
  text
    .split(/[\s,]+/)
    .map((part) => part.replace(/^d/i, ""))
    .filter(Boolean)
    .map(Number);

export type SystemSaveData = Omit<SystemFormData, "gameplay"> & {
  gameplay?: Omit<SystemGameplayFormData, "startingLanguages" | "languages" | "units" | "hitDice" | "hitPoints"> & {
    hitDice?: number[];
    hitPoints?: Omit<SystemHitPoints, "perLevelFixed"> & { perLevelFixed: number | null };
    units?: SystemUnitsInput;
    languages?: SystemGameplayInput["languages"];
    startingLanguages?: ProficiencyGrantInput[];
  };
};

export const systemFormToSaveData = ({ gameplay, ...data }: SystemFormData): SystemSaveData => {
  if (!gameplay) return data;
  const { startingLanguages, languages, units, hitDice, hitPoints, ...rest } = gameplay;
  return {
    ...data,
    gameplay: {
      ...rest,
      ...(hitDice !== undefined && { hitDice: parseHitDiceText(hitDice) }),
      ...(hitPoints && {
        hitPoints: {
          firstLevel: hitPoints.firstLevel,
          perLevel: hitPoints.perLevel,
          perLevelFixed: hitPoints.perLevelFixed.trim() ? Number(hitPoints.perLevelFixed) : null,
        },
      }),
      ...(units && { units: unitsFormToInput(units) }),
      // Saved languages by id; new ones by their draft key, which starting
      // languages may grant (the API gives them ids in the same save)
      ...(languages && {
        languages: languages.map(({ id, key, ...language }) => ({ ...language, ...(id ? { id } : { key }) })),
      }),
      ...(startingLanguages && { startingLanguages: startingLanguages.map(proficiencyGrantToInput) }),
    },
  };
};

/**
 * Form data for Role admin components
 */
export type RoleFormData = Pick<RoleInput, "name" | "introduction" | "characterSheets"> & {
  hitDie: string; // Select values are strings; converted to a number in roleFormToInput
  primaryAbilities: RolePrimaryAbilities<string>; // Ability ids, 1 to 3
  savingThrows: string[]; // Ability ids
  proficiencies: ProficiencyGrantFormData[]; // Skills, weapons, armor, tools
  multiclass: RoleMulticlassFormData;
  columns: RoleColumnFormData[]; // Class table columns, in display order
  subroleLevel: number; // The level the subrole is chosen at
  startingEquipment: StartingEquipmentFormData; // No options means none
  casting: CastingFormData[]; // One entry per power system
};

/**
 * A class table column in a form. key is the column's React key: its id once
 * saved, a draft key until then. values has one entry per level.
 */
export interface RoleColumnFormData {
  key: string;
  id?: string;
  name: string;
  format: RoleColumnFormat;
  values: string[];
}

/**
 * A role's multiclass rules in a form. prerequisites are only sent when
 * sameAsPrimary is off.
 */
export interface RoleMulticlassFormData {
  sameAsPrimary: boolean;
  prerequisites: RolePrimaryAbilities<string>; // Ability ids, 1 to 3
  proficiencies: ProficiencyGrantFormData[];
}

/**
 * A race's defense lists. Damage defenses pick from the system's damage types,
 * condition defenses from its conditions.
 */
export type RaceDamageDefenseList = "resistances" | "immunities" | "vulnerabilities";
export type RaceConditionDefenseList = "conditionAdvantages" | "conditionImmunities";

/**
 * Row labels for each defense list. Keyed by every list, in display order.
 */
export const DAMAGE_DEFENSE_LABELS: Record<RaceDamageDefenseList, string> = {
  resistances: "Resistance",
  immunities: "Immunity",
  vulnerabilities: "Vulnerability",
};
export const CONDITION_DEFENSE_LABELS: Record<RaceConditionDefenseList, string> = {
  conditionAdvantages: "Advantage on saves",
  conditionImmunities: "Immunity",
};

const DAMAGE_DEFENSE_LISTS = Object.keys(DAMAGE_DEFENSE_LABELS) as RaceDamageDefenseList[];
const CONDITION_DEFENSE_LISTS = Object.keys(CONDITION_DEFENSE_LABELS) as RaceConditionDefenseList[];

/**
 * One defense row in the race form: an item (damage type or condition) and the
 * list it goes in. The form edits each group as one list of rows, so an item
 * can only be picked once per group; raceFormToInput splits the rows back into
 * the API's lists.
 */
export interface RaceDefenseFormData {
  item: string; // Damage type or condition item id
  list: RaceDamageDefenseList | RaceConditionDefenseList;
  note: string; // "" = no note
}

/**
 * Form data for Race admin components
 * Same as RaceInput (ids) except parentRace uses "" for "none", and the
 * defense lists are edited as two groups of rows.
 * Images are managed by the MediaLibrary, not the form.
 */
export type RaceFormData = Omit<
  RaceInput,
  | "parentRace"
  | "traits"
  | "senses"
  | RaceDamageDefenseList
  | RaceConditionDefenseList
  | "lore"
  | "lineages"
  | "movement"
  | "images"
  | "backgroundImageId"
  | "size"
> & {
  parentRace?: string; // Parent race ID ("" = base race)
  // Size item ids and the description ("" for none); sent as null when both are empty
  size: { options: string[]; description: string };
  traits: RaceTraitFormData[];
  senses: RaceSenseFormData[];
  damageDefenses: RaceDefenseFormData[];
  conditionDefenses: RaceDefenseFormData[];
  lore: RaceLoreSectionFormData[]; // In order; order is set from position on submit
  lineages: RaceLineageFormData[];
  movement: RaceMovementFormData[]; // In order; order is set from position on submit
};

/**
 * One movement row in the race form. The entry's id is kept as entryId,
 * because useFieldArray uses `id` for its own row keys. A row has a speed in
 * feet, or is equal to another row's movement type.
 */
export interface RaceMovementFormData {
  entryId: string; // "" = new
  movementType: string; // Movement type item id
  speedMode: "speed" | "equalTo";
  speed: string; // Number input text, used when speedMode is "speed"
  equalTo: string; // Movement type item id, used when speedMode is "equalTo"
  note: string;
}

export const EMPTY_RACE_MOVEMENT: RaceMovementFormData = {
  entryId: "",
  movementType: "",
  speedMode: "speed",
  speed: "30",
  equalTo: "",
  note: "",
};

const raceMovementToFormData = (entry: RaceMovementType): RaceMovementFormData => ({
  entryId: entry.id,
  movementType: entry.movementType.id,
  speedMode: entry.equalTo ? "equalTo" : "speed",
  speed: entry.speed?.toString() ?? "",
  equalTo: entry.equalTo ?? "",
  note: entry.note ?? "",
});

const raceMovementToInput = (
  row: RaceMovementFormData,
  order: number,
): RaceMovementInput => ({
  ...(row.entryId && { id: row.entryId }),
  movementType: row.movementType,
  ...(row.speedMode === "speed"
    ? { speed: Number(row.speed) }
    : { equalTo: row.equalTo }),
  note: row.note.trim() || undefined,
  order,
});

/**
 * Lineage choices in the race form. Ids are kept as lineageId / optionId,
 * because useFieldArray uses `id` for its own row keys ("" = new).
 */
export interface RaceLineageFormData {
  lineageId: string;
  name: string;
  description: string; // Rich text HTML
  castingAbilities: string[]; // Ability ids the casting ability is picked from
  options: RaceLineageOptionFormData[];
}

export interface RaceLineageOptionFormData {
  optionId: string;
  name: string;
  description: string; // Plain text
  levels: RaceLineageLevelFormData[];
  // The option's mechanics; its senses and movement replace the race's own
  resistances: string[]; // Damage type ids
  senses: RaceSenseFormData[];
  movement: LineageMovementFormData[];
  proficiencies: ProficiencyGrantFormData[];
}

/** A lineage option's movement: a type and its speed (Wood Elf: Walk 35) */
export interface LineageMovementFormData {
  movementType: string; // Movement type item id
  speed: string; // Number input text
}

/** A lineage option's level in the race form: its text and the powers it grants */
export type RaceLineageLevelFormData = RaceLineageLevel<PowerGrantFormData>;

export const EMPTY_LINEAGE_OPTION: RaceLineageOptionFormData = {
  optionId: "",
  name: "",
  description: "",
  levels: [{ level: 1, text: "", powerGrants: [] }],
  resistances: [],
  senses: [],
  movement: [],
  proficiencies: [],
};

export const EMPTY_LINEAGE: RaceLineageFormData = {
  lineageId: "",
  name: "",
  description: "",
  castingAbilities: [],
  // A lineage is a choice, so it starts with two options
  options: [EMPTY_LINEAGE_OPTION, EMPTY_LINEAGE_OPTION],
};

const raceLineageToFormData = (lineage: RaceLineageType): RaceLineageFormData => ({
  lineageId: lineage.id,
  name: lineage.name,
  description: lineage.description ?? "",
  castingAbilities: lineage.castingAbilities.map((ability) => ability.id),
  options: lineage.options.map((option) => ({
    optionId: option.id,
    name: option.name,
    description: option.description ?? "",
    levels: option.levels.map((level) => ({
      level: level.level,
      text: level.text,
      powerGrants: level.powerGrants.map(powerGrantToFormData),
    })),
    resistances: option.resistances.map((entry) => entry.damageType.id),
    senses: option.senses.map(raceSenseToFormData),
    movement: option.movement.map((entry) => ({ movementType: entry.movementType.id, speed: String(entry.speed ?? "") })),
    proficiencies: option.proficiencies.map(proficiencyGrantToFormData),
  })),
});

const raceLineageToInput = (lineage: RaceLineageFormData): RaceLineageInput => ({
  ...(lineage.lineageId && { id: lineage.lineageId }),
  name: lineage.name.trim(),
  description: lineage.description,
  castingAbilities: lineage.castingAbilities,
  options: lineage.options.map((option) => ({
    ...(option.optionId && { id: option.optionId }),
    name: option.name.trim(),
    description: option.description.trim() || undefined,
    levels: option.levels.map(({ level, text, powerGrants }) => ({
      level,
      text: text.trim(),
      powerGrants: powerGrants.map(powerGrantToInput),
    })),
    resistances: option.resistances.map((damageType) => ({ damageType })),
    senses: option.senses.map(raceSenseToInput),
    movement: option.movement.map(({ movementType, speed }, order) => ({ movementType, speed: Number(speed), order })),
    proficiencies: option.proficiencies.map(proficiencyGrantToInput),
  })),
});

/**
 * One lore section in the race form. The section's id is kept as sectionId,
 * because useFieldArray uses `id` for its own row keys.
 */
export interface RaceLoreSectionFormData {
  sectionId: string; // "" = new section
  title: string;
  body: string; // Rich text HTML
}

// Titles offered as quick-add lore sections
export const LORE_SECTION_PRESETS = [
  "Appearance",
  "Culture",
  "Age",
  "Naming",
  "Relations",
] as const;

// The rows of one defense list, as sent to the API
const defenseRowsIn = (rows: RaceDefenseFormData[], list: RaceDefenseFormData["list"]) =>
  rows
    .filter((row) => row.list === list)
    .map((row) => ({ item: row.item, note: row.note.trim() || undefined }));

const toDamageDefenses = (rows: RaceDefenseFormData[], list: RaceDamageDefenseList) =>
  defenseRowsIn(rows, list).map(({ item, note }) => ({ damageType: item, note }));

const toConditionDefenses = (rows: RaceDefenseFormData[], list: RaceConditionDefenseList) =>
  defenseRowsIn(rows, list).map(({ item, note }) => ({ condition: item, note }));

/**
 * One trait row in the race form. Inputs hold text, so the numbers and the
 * uses choice are converted in raceFormToInput.
 */
export interface RaceTraitFormData {
  trait: string; // Trait id
  level: string; // "" = from level 1
  uses: FeatureUsesFormData | null; // A feature's uses; null = no limit
  choices: FeatureChoiceFormData[]; // A feature's choices
  proficiencies: ProficiencyGrantFormData[]; // What the trait grants on this race
  featGrants: FeatGrantFormData[]; // Feats it grants on this race (Human: Versatile)
  powerGrants: PowerGrantFormData[]; // Powers it grants on this race
}

/**
 * One proficiency grant in a form. count is input text, used for choices;
 * proficiencyGrantToInput converts it.
 */
export interface ProficiencyGrantFormData {
  category: ProficiencyCategory;
  type: ProficiencyGrantInput["type"];
  count: string;
  options: string[]; // Skill or list item ids
  group: string; // Tool or language choices: a tool-groups or language-categories item id, or "" for none
  expertise: boolean; // Skill and tool grants only
}

export const EMPTY_PROFICIENCY_GRANT: ProficiencyGrantFormData = {
  category: "skill",
  type: "choice",
  count: "1",
  options: [],
  group: "",
  expertise: false,
};

export const proficiencyGrantToFormData = (
  grant: ProficiencyGrantType,
): ProficiencyGrantFormData => ({
  category: grant.category,
  type: grant.type,
  count: grant.type === "choice" ? grant.count.toString() : "1",
  options: grant.options.map((option) => option.id),
  group: (grant.type === "choice" && grant.group?.id) || "",
  expertise: grant.expertise === true,
});

export const proficiencyGrantToInput = ({
  category,
  type,
  count,
  options,
  group,
  expertise,
}: ProficiencyGrantFormData): ProficiencyGrantInput => {
  const extras = { ...(expertise && { expertise }) };
  return type === "choice"
    ? { category, type, count: Number(count), options, ...(group && { group }), ...extras }
    : { category, type, options, ...extras };
};

/**
 * One part of a ScalingAmount in a form: one field per amount type, numbers
 * as input text. Only the fields of the chosen type are sent.
 */
export interface ScalingAmountPartFormData {
  type: ScalingAmountKind;
  value: string; // fixed
  ability: string; // abilityModifier: ability id
  minimum: string; // abilityModifier: "" for none, "0" lets the amount be 0
  column: string; // column: role column id
  multiplier: string; // level
  divisor: string; // level: "" or "1" for none
  rounding: ScalingAmountRounding; // level, with a divisor
}

/** A ScalingAmount in a form: a part, and a plus part when hasPlus */
export interface ScalingAmountFormData extends ScalingAmountPartFormData {
  hasPlus: boolean;
  plus: ScalingAmountPartFormData;
}

export const EMPTY_SCALING_AMOUNT_PART: ScalingAmountPartFormData = {
  type: "fixed",
  value: "1",
  ability: "",
  minimum: "",
  column: "",
  multiplier: "1",
  divisor: "",
  rounding: "down",
};

export const EMPTY_SCALING_AMOUNT: ScalingAmountFormData = {
  ...EMPTY_SCALING_AMOUNT_PART,
  hasPlus: false,
  plus: EMPTY_SCALING_AMOUNT_PART,
};

const partToFormData = (part: ScalingAmountPart<ScalingAbility>): ScalingAmountPartFormData => ({
  ...EMPTY_SCALING_AMOUNT_PART,
  type: part.type,
  ...(part.type === "fixed" && { value: String(part.value) }),
  ...(part.type === "abilityModifier" && {
    ability: part.ability.id,
    minimum: part.minimum === undefined ? "" : String(part.minimum),
  }),
  ...(part.type === "column" && { column: part.column }),
  ...(part.type === "level" && {
    multiplier: String(part.multiplier),
    divisor: part.divisor ? String(part.divisor) : "",
    rounding: part.rounding ?? "down",
  }),
});

export const scalingAmountToFormData = (amount: ScalingAmountType): ScalingAmountFormData => ({
  ...partToFormData(amount),
  hasPlus: !!amount.plus,
  plus: amount.plus ? partToFormData(amount.plus) : EMPTY_SCALING_AMOUNT_PART,
});

const partToInput = (part: ScalingAmountPartFormData): ScalingAmountPart<string> => {
  switch (part.type) {
    case "fixed":
      return { type: "fixed", value: Number(part.value) };
    case "proficiencyBonus":
      return { type: "proficiencyBonus" };
    case "abilityModifier":
      return {
        type: "abilityModifier",
        ability: part.ability,
        ...(part.minimum.trim() !== "" && { minimum: Number(part.minimum) }),
      };
    case "column":
      return { type: "column", column: part.column };
    case "level": {
      // A divisor of 1 is none; rounding only matters with a divisor
      const divisor = Number(part.divisor) > 1 ? Number(part.divisor) : undefined;
      return {
        type: "level",
        multiplier: Number(part.multiplier),
        ...(divisor && { divisor, ...(part.rounding === "up" && { rounding: "up" as const }) }),
      };
    }
  }
};

export const scalingAmountToInput = (amount: ScalingAmountFormData): ScalingAmountInput => ({
  ...partToInput(amount),
  ...(amount.hasPlus && { plus: partToInput(amount.plus) }),
});

/**
 * A feature's uses in a form: recharges are ids of the system's recharges
 * list ("" until one is picked). The partial regain is only sent with
 * hasPartialRegain checked.
 */
export interface FeatureUsesFormData {
  amount: ScalingAmountFormData;
  recharge: string;
  hasPartialRegain: boolean;
  partialRegain: { recharge: string; amount: ScalingAmountFormData };
}

export const EMPTY_FEATURE_USES: FeatureUsesFormData = {
  amount: EMPTY_SCALING_AMOUNT,
  recharge: "",
  hasPartialRegain: false,
  partialRegain: { recharge: "", amount: EMPTY_SCALING_AMOUNT },
};

export const featureUsesToFormData = (uses: FeatureUsesType): FeatureUsesFormData => ({
  amount: scalingAmountToFormData(uses.amount),
  recharge: uses.recharge.id,
  hasPartialRegain: uses.partialRegain !== undefined,
  partialRegain: uses.partialRegain
    ? { recharge: uses.partialRegain.recharge.id, amount: scalingAmountToFormData(uses.partialRegain.amount) }
    : EMPTY_FEATURE_USES.partialRegain,
});

export const featureUsesToInput = (uses: FeatureUsesFormData): FeatureUsesInput => ({
  amount: scalingAmountToInput(uses.amount),
  recharge: uses.recharge,
  ...(uses.hasPartialRegain && {
    partialRegain: { recharge: uses.partialRegain.recharge, amount: scalingAmountToInput(uses.partialRegain.amount) },
  }),
});


/**
 * A feat grant in a form (FeatGrant). key is the row's React key. A fixed
 * grant uses feats; a choice uses count, categories and feats (only these,
 * when any are checked).
 */
export interface FeatGrantFormData {
  key: string;
  type: "fixed" | "choice";
  feats: string[];
  count: ScalingAmountFormData;
  categories: string[];
}

// A new grant: a choice of one feat
export const newFeatGrant = (): FeatGrantFormData => ({
  key: newDraftKey(),
  type: "choice",
  feats: [],
  count: { ...EMPTY_SCALING_AMOUNT, type: "fixed", value: "1" },
  categories: [],
});

export const featGrantToFormData = (grant: FeatGrantType): FeatGrantFormData => ({
  key: newDraftKey(),
  type: grant.type,
  feats: grant.feats?.map((feat) => feat.id) ?? [],
  count:
    grant.type === "choice"
      ? scalingAmountToFormData(grant.count)
      : { ...EMPTY_SCALING_AMOUNT, type: "fixed", value: "1" },
  categories: grant.type === "choice" ? grant.categories.map((category) => category.id) : [],
});

export const featGrantToInput = (grant: FeatGrantFormData): FeatGrantInput =>
  grant.type === "fixed"
    ? { type: "fixed", feats: grant.feats }
    : {
        type: "choice",
        count: scalingAmountToInput(grant.count),
        categories: grant.categories,
        ...(grant.feats.length && { feats: grant.feats }),
      };

/**
 * Weapon Mastery a feature grants, in a form: a count, weapon category ids,
 * and "" for melee and ranged weapons alike
 */
export interface FeatureWeaponMasteryFormData {
  count: ScalingAmountFormData;
  categories: string[];
  kind: "" | WeaponKind;
}

export const EMPTY_FEATURE_WEAPON_MASTERY: FeatureWeaponMasteryFormData = {
  count: EMPTY_SCALING_AMOUNT,
  categories: [],
  kind: "",
};

export const featureWeaponMasteryToFormData = (
  weaponMastery: FeatureWeaponMasteryType,
): FeatureWeaponMasteryFormData => ({
  count: scalingAmountToFormData(weaponMastery.count),
  categories: weaponMastery.categories.map((category) => category.id),
  kind: weaponMastery.kind ?? "",
});

export const featureWeaponMasteryToInput = (
  weaponMastery: FeatureWeaponMasteryFormData,
): FeatureWeaponMasteryInput => ({
  count: scalingAmountToInput(weaponMastery.count),
  categories: weaponMastery.categories,
  ...(weaponMastery.kind && { kind: weaponMastery.kind }),
});

/**
 * One option of a feature choice in a form. key is the row's React and drag
 * key: the id for saved options, a draft key for new ones.
 */
export interface FeatureChoiceOptionFormData extends OptionGrantsFormData {
  key: string;
  id?: string;
  name: string;
  description: string; // Rich text HTML
  minLevel: string; // Input text, "" for none
  prerequisite: string;
}

/** What picking an option grants: proficiencies, feats and powers */
export interface OptionGrantsFormData {
  proficiencies: ProficiencyGrantFormData[];
  featGrants: FeatGrantFormData[];
  powerGrants: PowerGrantFormData[];
}

export interface FeatureChoiceFormData {
  key: string;
  id?: string;
  name: string;
  count: ScalingAmountFormData;
  options: FeatureChoiceOptionFormData[];
}

export const newChoiceOption = (): FeatureChoiceOptionFormData => ({
  key: newDraftKey(),
  name: "",
  description: "",
  minLevel: "",
  prerequisite: "",
  proficiencies: [],
  featGrants: [],
  powerGrants: [],
});

export const newFeatureChoice = (): FeatureChoiceFormData => ({
  key: newDraftKey(),
  name: "",
  count: EMPTY_SCALING_AMOUNT,
  options: [newChoiceOption()],
});

export const featureChoiceToFormData = (
  choice: FeatureChoiceType,
): FeatureChoiceFormData => ({
  key: choice.id,
  id: choice.id,
  name: choice.name,
  count: scalingAmountToFormData(choice.count),
  options: choice.options.map((option) => ({
    key: option.id,
    id: option.id,
    name: option.name,
    description: option.description ?? "",
    minLevel: option.minLevel ? String(option.minLevel) : "",
    prerequisite: option.prerequisite ?? "",
    proficiencies: option.proficiencies.map(proficiencyGrantToFormData),
    featGrants: option.featGrants.map(featGrantToFormData),
    powerGrants: option.powerGrants.map(powerGrantToFormData),
  })),
});

export const featureChoiceToInput = (
  choice: FeatureChoiceFormData,
): FeatureChoiceInput => ({
  ...(choice.id && { id: choice.id }),
  name: choice.name.trim(),
  count: scalingAmountToInput(choice.count),
  options: choice.options.map((option) => ({
    ...(option.id && { id: option.id }),
    name: option.name.trim(),
    ...(hasText(option.description) && { description: option.description }),
    ...(option.minLevel && { minLevel: Number(option.minLevel) }),
    ...(option.prerequisite.trim() && { prerequisite: option.prerequisite.trim() }),
    proficiencies: option.proficiencies.map(proficiencyGrantToInput),
    featGrants: option.featGrants.map(featGrantToInput),
    powerGrants: option.powerGrants.map(powerGrantToInput),
  })),
});

/**
 * One sense row in the race form (range from a number input)
 */
export interface RaceSenseFormData {
  sense: string; // Sense item id
  range: number; // Feet
  note: string; // "" = no note
}

export const EMPTY_RACE_SENSE: RaceSenseFormData = {
  sense: "",
  range: 60,
  note: "",
};

const raceSenseToFormData = (entry: RaceSenseType): RaceSenseFormData => ({
  sense: entry.sense.id,
  range: entry.range,
  note: entry.note ?? "",
});

const raceSenseToInput = (row: RaceSenseFormData): RaceSenseInput => ({
  sense: row.sense,
  range: row.range,
  note: row.note.trim() || undefined,
});

export const EMPTY_RACE_TRAIT: RaceTraitFormData = {
  trait: "",
  level: "",
  uses: null,
  choices: [],
  proficiencies: [],
  featGrants: [],
  powerGrants: [],
};

const raceTraitToFormData = (link: RaceTraitType): RaceTraitFormData => ({
  trait: link.trait.id,
  level: link.level?.toString() ?? "",
  uses: link.uses ? featureUsesToFormData(link.uses) : null,
  choices: link.choices.map(featureChoiceToFormData),
  proficiencies: link.proficiencies.map(proficiencyGrantToFormData),
  featGrants: link.featGrants.map(featGrantToFormData),
  powerGrants: link.powerGrants.map(powerGrantToFormData),
});

const raceTraitToInput = (row: RaceTraitFormData): RaceTraitInput => ({
  trait: row.trait,
  proficiencies: row.proficiencies.map(proficiencyGrantToInput),
  featGrants: row.featGrants.map(featGrantToInput),
  powerGrants: row.powerGrants.map(powerGrantToInput),
  level: row.level ? Number(row.level) : undefined,
  uses: row.uses ? featureUsesToInput(row.uses) : undefined,
  choices: row.choices.map(featureChoiceToInput),
});

// =============================================================================
// FORM -> INPUT CONVERSION
// =============================================================================

/**
 * Converts Race form values to the RaceInput payload sent to the API
 */
export const raceFormToInput = ({
  damageDefenses,
  conditionDefenses,
  lore,
  lineages,
  movement,
  ...data
}: RaceFormData): RaceInput => ({
  ...data,
  movement: movement.map(raceMovementToInput),
  lineages: lineages.map(raceLineageToInput),
  lore: lore.map(({ sectionId, title, body }, order) => ({
    ...(sectionId && { id: sectionId }),
    title: title.trim(),
    body,
    order,
  })),
  resistances: toDamageDefenses(damageDefenses, "resistances"),
  immunities: toDamageDefenses(damageDefenses, "immunities"),
  vulnerabilities: toDamageDefenses(damageDefenses, "vulnerabilities"),
  conditionAdvantages: toConditionDefenses(conditionDefenses, "conditionAdvantages"),
  conditionImmunities: toConditionDefenses(conditionDefenses, "conditionImmunities"),
  parentRace: data.parentRace || null,
  // "" until a creature type is picked; the API then uses the list's default
  creatureType: data.creatureType || undefined,
  // The description can stand alone; with neither, the size is cleared
  size:
    data.size.options.length || data.size.description?.trim()
      ? { options: data.size.options, description: data.size.description?.trim() || undefined }
      : null,
  traits: data.traits.map(raceTraitToInput),
  senses: data.senses.map(raceSenseToInput),
});

/**
 * Converts Role form values to the RoleInput payload sent to the API
 */
export const roleFormToInput = ({
  multiclass,
  columns,
  startingEquipment,
  casting,
  ...data
}: RoleFormData): RoleInput => ({
  ...data,
  startingEquipment: startingEquipmentFormToInput(startingEquipment),
  casting: casting.map(castingFormToInput),
  hitDie: data.hitDie ? Number(data.hitDie) : undefined,
  proficiencies: data.proficiencies.map(proficiencyGrantToInput),
  multiclass: {
    prerequisites: multiclass.sameAsPrimary ? null : multiclass.prerequisites,
    proficiencies: multiclass.proficiencies.map(proficiencyGrantToInput),
  },
  // New columns go by their draft key, which casting amounts may use: the
  // API gives them ids in the same save
  columns: columns.map(({ id, key, name, format, values }) => ({
    ...(id ? { id } : { key }),
    name: name.trim(),
    format,
    values: values.map((value) => value.trim()),
  })),
});

/**
 * Form data for Trait admin components
 */
export type TraitFormData = Pick<TraitType, "name" | "description">;

// =============================================================================
// FORM INITIALIZATION HELPERS
// =============================================================================

/**
 * Creates form data for Race from entity data (no race = empty create form)
 */
export const createRaceFormData = (race?: RaceType): RaceFormData => ({
  name: race?.name || "",
  introduction: race?.introduction || "",
  size: {
    options: race?.size.options.map((option) => option.id) ?? [],
    description: race?.size.description || "",
  },
  parentRace: race?.parentRace?.id || "",
  creatureType: race?.creatureType.id || "",
  movement: [...(race?.movement ?? [])]
    .sort((a, b) => a.order - b.order)
    .map(raceMovementToFormData),
  lineages: race?.lineages.map(raceLineageToFormData) ?? [],
  lore: [...(race?.lore ?? [])]
    .sort((a, b) => a.order - b.order)
    .map((section) => ({
      sectionId: section.id,
      title: section.title,
      body: section.body,
    })),
  features_description: race?.features_description || "",
  traits: race?.traits.map(raceTraitToFormData) ?? [],
  senses: race?.senses.map(raceSenseToFormData) ?? [],
  damageDefenses: DAMAGE_DEFENSE_LISTS.flatMap((list) =>
    (race?.[list] ?? []).map((entry) => ({
      item: entry.damageType.id,
      list,
      note: entry.note ?? "",
    })),
  ),
  conditionDefenses: CONDITION_DEFENSE_LISTS.flatMap((list) =>
    (race?.[list] ?? []).map((entry) => ({
      item: entry.condition.id,
      list,
      note: entry.note ?? "",
    })),
  ),
  hiddenParentTraits: race?.hiddenParentTraits ?? [],
  characterSheets: race?.characterSheets || [],
});

// Hit die a new role starts with, when the system has it (else its smallest)
const DEFAULT_HIT_DIE = 8;
// The level a new role's subrole is chosen at (5e: 3), within the max level
const DEFAULT_SUBROLE_LEVEL = 3;

/**
 * Creates form data for Role from entity data (no role = empty create form).
 * Starting equipment money starts in the display currency.
 */
export const createRoleFormData = (
  role: RoleType | undefined,
  gameplay: Pick<SystemGameplay, "maxLevel" | "displayCurrency" | "hitDice">,
): RoleFormData => ({
  name: role?.name || "",
  introduction: role?.introduction || "",
  hitDie: String(role?.hitDie ?? (gameplay.hitDice.includes(DEFAULT_HIT_DIE) ? DEFAULT_HIT_DIE : gameplay.hitDice[0])),
  subroleLevel: role?.subroleLevel ?? Math.min(DEFAULT_SUBROLE_LEVEL, gameplay.maxLevel),
  primaryAbilities: {
    abilities: role?.primaryAbilities.abilities.map((ability) => ability.id) ?? [],
    mode: role?.primaryAbilities.mode ?? "any",
  },
  savingThrows: role?.savingThrows.map((ability) => ability.id) ?? [],
  proficiencies: role?.proficiencies.map(proficiencyGrantToFormData) ?? [],
  multiclass: {
    sameAsPrimary: !role?.multiclass.prerequisites,
    prerequisites: {
      abilities: role?.multiclass.prerequisites?.abilities.map((ability) => ability.id) ?? [],
      mode: role?.multiclass.prerequisites?.mode ?? "any",
    },
    proficiencies: role?.multiclass.proficiencies.map(proficiencyGrantToFormData) ?? [],
  },
  columns:
    role?.columns.map((column) => ({
      key: column.id,
      id: column.id,
      name: column.name,
      format: column.format,
      values: column.values,
    })) ?? [],
  startingEquipment: createStartingEquipmentFormData(role?.startingEquipment, gameplay.displayCurrency),
  casting: role?.casting.map(castingToFormData) ?? [],
  characterSheets: role?.characterSheets || [],
});

/**
 * Creates form data for Trait from entity data (no trait = empty create form)
 */
export const createTraitFormData = (trait?: TraitType): TraitFormData => ({
  name: trait?.name || "",
  description: trait?.description || "",
});

/**
 * Creates form data for System from entity data
 * Returns proper nested structure matching SystemType
 */
export const createSystemFormData = (
  system: SystemType,
  formatLanguagesForForm: (languages: LanguageType[]) => LanguageFormData[]
): SystemFormData => ({
  name: system.name || "",
  // Empty means the default name ("Race" / "Races", "Role" / "Roles", ...)
  labels: Object.fromEntries(
    LABELLED_ENTITIES.map((entity) => [
      entity,
      { singular: system.labels?.[entity]?.singular ?? "", plural: system.labels?.[entity]?.plural ?? "" },
    ]),
  ),
  introduction: {
    introduction: system.introduction?.introduction || "",
    excerpt: system.introduction?.excerpt || "",
    featuredImageId: system.introduction?.featuredImageId,
    thumbnailImageId: system.introduction?.thumbnailImageId,
  },
  gameplay: {
    languages: formatLanguagesForForm(system.gameplay?.languages || []),
    maxLevel: system.gameplay?.maxLevel,
    proficiencyBonus: system.gameplay?.proficiencyBonus ?? [],
    hitPointAbility: system.gameplay?.hitPointAbility?.id ?? "",
    // Only for a saved system (a new one gets the API's defaults)
    hitDice: system.gameplay?.hitDice?.join(", "),
    hitPoints: system.gameplay?.hitPoints && {
      firstLevel: system.gameplay.hitPoints.firstLevel,
      perLevel: system.gameplay.hitPoints.perLevel,
      perLevelFixed: system.gameplay.hitPoints.perLevelFixed?.toString() ?? "",
    },
    multiclassing: system.gameplay?.multiclassing,
    currencies: system.gameplay?.currencies?.map((currency) => ({
      id: currency.id,
      name: currency.name,
      abbreviation: currency.abbreviation,
      value: currency.value,
      display: currency.id === system.gameplay.displayCurrency,
    })),
    units: system.gameplay?.units && unitsToFormData(system.gameplay.units),
    startingLanguages: (system.gameplay?.startingLanguages ?? []).map(proficiencyGrantToFormData),
  },
  guide: system.guide || {},
});

// =============================================================================
// MUTATION DATA TYPES
// =============================================================================

export interface SystemMutationData {
  newSystem: SystemSaveData;
  systemSlug: string;
}

/**
 * Base interface for entity admin forms. Each form takes its entity under its
 * own name (race, role, trait); leaving it out puts the form in create mode.
 */
interface BaseAdminFormProps<TFormData> {
  isUpdating: boolean;
  optimisticData: Partial<TFormData> | null;
  onSubmit: (data: TFormData) => void;
  // Optional delete functionality
  systemSlug?: string;
  sectionSlug?: string;
  onDelete?: () => void;
  isDeleting?: boolean;
}

/**
 * Admin form props for System components
 */
export interface AdminSystemFormProps {
  system: SystemType;
  isUpdating: boolean;
  optimisticData: Partial<SystemFormData> | null;
  onSubmit: (data: SystemSaveData) => void;
  formatLanguagesForForm: (languages: LanguageType[]) => LanguageFormData[];
  // Optional delete functionality
  systemSlug?: string;
  onDelete?: () => void;
  isDeleting?: boolean;
  // The API's message when the last save failed (e.g. what blocks a lower max level)
  // The last save's error (an ApiError): shown on its fields, the rest at the top
  saveError?: Error | null;
}

/**
 * Admin form props for Role components
 */
export interface AdminRoleFormProps extends BaseAdminFormProps<RoleFormData> {
  role?: RoleType; // undefined = create a new role
  system: SystemType;
  onRefetch?: () => void;
  // The last save's error (an ApiError): shown on its fields, the rest at the top
  saveError?: Error | null;
}

/**
 * Admin form props for Race components
 */
export interface AdminRaceFormProps extends BaseAdminFormProps<RaceFormData> {
  race?: RaceType; // undefined = create a new race
  system: SystemType;
}

/**
 * Admin form props for Trait components
 */
export interface AdminTraitFormProps extends BaseAdminFormProps<TraitFormData> {
  trait?: TraitType; // undefined = create a new trait
}

// =============================================================================
// SUBROLES
// =============================================================================

/**
 * Form data for Subrole admin components
 */
export type SubroleFormData = Pick<SubroleInput, "name" | "introduction" | "characterSheets"> & {
  proficiencies: ProficiencyGrantFormData[];
  casting: CastingFormData[]; // Power systems the subrole adds
};

export const createSubroleFormData = (subrole?: SubroleType): SubroleFormData => ({
  name: subrole?.name ?? "",
  introduction: subrole?.introduction ?? "",
  proficiencies: subrole?.proficiencies.map(proficiencyGrantToFormData) ?? [],
  casting: subrole?.casting.map(castingToFormData) ?? [],
  characterSheets: subrole?.characterSheets ?? [],
});

export const subroleFormToInput = (data: SubroleFormData): SubroleInput => ({
  ...data,
  proficiencies: data.proficiencies.map(proficiencyGrantToInput),
  casting: data.casting.map(castingFormToInput),
});

/**
 * Admin form props for Subrole components
 */
export interface AdminSubroleFormProps extends BaseAdminFormProps<SubroleFormData> {
  subrole?: SubroleType; // undefined = create a new subrole
  // The parent role: its name, columns (column amounts) and subrole level
  // (where features start)
  role: SubroleRoleSummary;
  // The role's casting: a subrole can't add a power system its role uses
  roleCasting: Array<{ powerSystem: { id: string; name: string } }>;
  system: SystemType;
  onRefetch?: () => void;
}
