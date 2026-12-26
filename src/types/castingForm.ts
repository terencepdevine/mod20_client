import {
  PowerCastingInput,
  PowerCastingRitual,
  PowerCastingType,
  PowerSystemType,
} from "@mod20/types";
import {
  EMPTY_SCALING_AMOUNT,
  ScalingAmountFormData,
  scalingAmountToFormData,
  scalingAmountToInput,
} from "./adminTypes";
import { newDraftKey } from "../utils/draftKey";
import { validateScalingAmount } from "../utils/scalingAmount";

// The API's limit (mod20_api utils/castingInput.ts)
export const CASTING_CHANGE_COUNT_MAX = 999;

/**
 * One casting entry in a form. Numbers are input text; changeAny means
 * "any" number of prepared powers can be changed. changeWhen is a recharges
 * item id or "levelUp".
 */
export interface CastingFormData {
  key: string;
  powerSystem: string; // PowerSystem id
  ability: string;
  startLevel: string;
  resourceTable: string;
  hasTierZero: boolean;
  tierZero: ScalingAmountFormData;
  prepared: ScalingAmountFormData;
  changeWhen: string;
  changeAny: boolean;
  changeCount: string;
  ritual: PowerCastingRitual;
  focus: string[]; // gear-categories ids
  book: boolean;
  description: string; // Rich text HTML, kept as saved
}

// A function, not a constant: adminTypes imports this module, so its values
// are only read at call time
const fixedOne = (): ScalingAmountFormData => ({ ...EMPTY_SCALING_AMOUNT, type: "fixed", value: "1" });

/**
 * A new entry for a power system: the first ability and table, starting at
 * startLevel, 1 prepared, changed when that table recharges (or on gaining
 * a level, without a table), and the rules it enables off
 */
export const newCasting = (
  powerSystem: PowerSystemType,
  abilityId: string,
  startLevel: number,
): CastingFormData => ({
  key: newDraftKey(),
  powerSystem: powerSystem.id,
  ability: abilityId,
  startLevel: String(startLevel),
  resourceTable: powerSystem.resourceTables[0]?.id ?? "",
  hasTierZero: false,
  tierZero: fixedOne(),
  prepared: fixedOne(),
  changeWhen: powerSystem.resourceTables[0]?.recharge.id ?? "levelUp",
  changeAny: true,
  changeCount: "1",
  ritual: "none",
  focus: [],
  book: false,
  description: "",
});

export const castingToFormData = (casting: PowerCastingType): CastingFormData => ({
  key: casting.powerSystem.id,
  powerSystem: casting.powerSystem.id,
  ability: casting.ability.id,
  startLevel: String(casting.startLevel),
  resourceTable: casting.resourceTable.id,
  hasTierZero: !!casting.tierZero,
  tierZero: casting.tierZero ? scalingAmountToFormData(casting.tierZero) : fixedOne(),
  prepared: scalingAmountToFormData(casting.prepared),
  changeWhen: casting.changePrepared.when === "levelUp" ? "levelUp" : casting.changePrepared.when.id,
  changeAny: casting.changePrepared.count === "any",
  changeCount: casting.changePrepared.count === "any" ? "1" : String(casting.changePrepared.count),
  ritual: casting.ritual,
  focus: casting.focus.map((category) => category.id),
  book: casting.book,
  description: casting.description ?? "",
});

export const castingFormToInput = (casting: CastingFormData): PowerCastingInput => ({
  powerSystem: casting.powerSystem,
  ability: casting.ability,
  startLevel: Number(casting.startLevel),
  resourceTable: casting.resourceTable,
  ...(casting.hasTierZero && { tierZero: scalingAmountToInput(casting.tierZero) }),
  prepared: scalingAmountToInput(casting.prepared),
  changePrepared: { when: casting.changeWhen, count: casting.changeAny ? "any" : Number(casting.changeCount) },
  ritual: casting.ritual,
  focus: casting.focus,
  book: casting.book,
  ...(casting.description && { description: casting.description }),
});

const isWhole = (text: string, min: number, max: number) => {
  const value = Number(text);
  return text.trim() !== "" && Number.isInteger(value) && value >= min && value <= max;
};

/**
 * Form check matching the API's rules (parseCasting). names finds a power
 * system's name for messages. Returns true, or the first problem.
 */
export const validateCasting = (
  entries: CastingFormData[],
  { minLevel, maxLevel, names }: { minLevel: number; maxLevel: number; names: (id: string) => string },
): true | string => {
  for (const entry of entries) {
    const name = names(entry.powerSystem);
    if (!entry.ability) return `${name}: choose an ability`;
    if (!isWhole(entry.startLevel, minLevel, maxLevel)) {
      return `${name}: the start level is a whole number from ${minLevel} to ${maxLevel}`;
    }
    if (!entry.resourceTable) return `${name}: choose a resource table`;
    if (entry.hasTierZero) {
      const tierZero = validateScalingAmount(entry.tierZero, name);
      if (tierZero !== true) return tierZero;
    }
    const prepared = validateScalingAmount(entry.prepared, name);
    if (prepared !== true) return prepared;
    if (!entry.changeAny && !isWhole(entry.changeCount, 1, CASTING_CHANGE_COUNT_MAX)) {
      return `${name}: the number changed is a whole number from 1 to ${CASTING_CHANGE_COUNT_MAX}`;
    }
  }
  return true;
};
