import {
  AbilityScoreIncreaseInput,
  AbilityScoreIncreaseType,
  FeatInput,
  FeatType,
  PrimaryAbilityMode,
} from "@mod20/types";
import {
  ProficiencyGrantFormData,
  proficiencyGrantToFormData,
  proficiencyGrantToInput,
} from "./adminTypes";

// The API's limits (mod20_api utils/abilityScoreIncrease.ts, utils/featInput.ts)
export const MAX_ABILITY_SCORE_POINTS = 10;
export const MAX_SCORE_MAXIMUM = 100;
export const MAX_ABILITY_SCORE_MINIMUM = 30;
export const FEAT_NAME_MIN_LENGTH = 2;
export const FEAT_NAME_MAX_LENGTH = 60;
export const PREREQUISITE_FEATURE_MAX_LENGTH = 200;
export const PREREQUISITE_TEXT_MAX_LENGTH = 500;

/**
 * An ability score increase in a form: ability ids (none = any), numbers as
 * the inputs' text
 */
export interface AbilityScoreIncreaseFormData {
  abilities: string[];
  points: string;
  maxPerAbility: string;
  scoreMaximum: string;
}

// The 5e feat default: one ability +2 or two +1, up to 20
export const DEFAULT_ABILITY_SCORE_INCREASE: AbilityScoreIncreaseFormData = {
  abilities: [],
  points: "2",
  maxPerAbility: "2",
  scoreMaximum: "20",
};

export const abilityScoreIncreaseToFormData = (
  increase: AbilityScoreIncreaseType | undefined,
): AbilityScoreIncreaseFormData | null =>
  increase
    ? {
        abilities: increase.abilities.map((ability) => ability.id),
        points: String(increase.points),
        maxPerAbility: String(increase.maxPerAbility),
        scoreMaximum: String(increase.scoreMaximum),
      }
    : null;

// null (none) clears it in the API
export const abilityScoreIncreaseFormToInput = (
  increase: AbilityScoreIncreaseFormData | null,
): AbilityScoreIncreaseInput | null =>
  increase
    ? {
        abilities: increase.abilities,
        points: Number(increase.points),
        maxPerAbility: Number(increase.maxPerAbility),
        scoreMaximum: Number(increase.scoreMaximum),
      }
    : null;

/**
 * A feat's prerequisites in a form. "" or empty lists are unset;
 * hasAbilityScores turns the ability score part on.
 */
export interface FeatPrerequisitesFormData {
  minLevel: string;
  hasAbilityScores: boolean;
  abilityScores: { abilities: string[]; mode: PrimaryAbilityMode; minimum: string };
  feats: string[]; // Feat ids
  proficiencies: string[]; // Weapon, armor or tool proficiency list item ids
  feature: string;
  text: string;
}

export interface FeatFormData {
  name: string;
  category: string; // feat-categories item id
  introduction: string;
  repeatable: boolean;
  abilityScoreIncrease: AbilityScoreIncreaseFormData | null; // null: none
  proficiencies: ProficiencyGrantFormData[];
  prerequisites: FeatPrerequisitesFormData;
}

const text = (value: number | undefined) => (value === undefined ? "" : String(value));

export const createFeatFormData = (feat?: FeatType): FeatFormData => ({
  name: feat?.name ?? "",
  category: feat?.category.id ?? "",
  introduction: feat?.introduction ?? "",
  repeatable: feat?.repeatable ?? false,
  abilityScoreIncrease: abilityScoreIncreaseToFormData(feat?.abilityScoreIncrease),
  proficiencies: feat?.proficiencies.map(proficiencyGrantToFormData) ?? [],
  prerequisites: {
    minLevel: text(feat?.prerequisites.minLevel),
    hasAbilityScores: !!feat?.prerequisites.abilityScores,
    abilityScores: {
      abilities: feat?.prerequisites.abilityScores?.abilities.map((ability) => ability.id) ?? [],
      mode: feat?.prerequisites.abilityScores?.mode ?? "any",
      minimum: text(feat?.prerequisites.abilityScores?.minimum ?? 13),
    },
    feats: feat?.prerequisites.feats?.map((other) => other.id) ?? [],
    proficiencies: feat?.prerequisites.proficiencies?.map((item) => item.id) ?? [],
    feature: feat?.prerequisites.feature ?? "",
    text: feat?.prerequisites.text ?? "",
  },
});

export const featFormToInput = (data: FeatFormData): FeatInput => {
  const { prerequisites } = data;
  return {
    name: data.name.trim(),
    category: data.category,
    introduction: data.introduction,
    repeatable: data.repeatable,
    abilityScoreIncrease: abilityScoreIncreaseFormToInput(data.abilityScoreIncrease),
    proficiencies: data.proficiencies.map(proficiencyGrantToInput),
    prerequisites: {
      ...(prerequisites.minLevel.trim() && { minLevel: Number(prerequisites.minLevel) }),
      ...(prerequisites.hasAbilityScores && {
        abilityScores: {
          abilities: prerequisites.abilityScores.abilities,
          mode: prerequisites.abilityScores.mode,
          minimum: Number(prerequisites.abilityScores.minimum),
        },
      }),
      ...(prerequisites.feats.length && { feats: prerequisites.feats }),
      ...(prerequisites.proficiencies.length && { proficiencies: prerequisites.proficiencies }),
      ...(prerequisites.feature.trim() && { feature: prerequisites.feature.trim() }),
      ...(prerequisites.text.trim() && { text: prerequisites.text.trim() }),
    },
  };
};

const isWhole = (value: string, min: number, max: number) => {
  const number = Number(value);
  return value.trim() !== "" && Number.isInteger(number) && number >= min && number <= max;
};

/**
 * Form check matching the API's rules (parseAbilityScoreIncrease). Returns
 * true, or the first problem.
 */
export const validateAbilityScoreIncrease = (value: AbilityScoreIncreaseFormData): true | string => {
  if (!isWhole(value.points, 1, MAX_ABILITY_SCORE_POINTS)) {
    return `Points are a whole number from 1 to ${MAX_ABILITY_SCORE_POINTS}`;
  }
  const points = Number(value.points);
  if (!isWhole(value.maxPerAbility, 1, points)) return `The most per ability is a whole number from 1 to ${points}`;
  if (!isWhole(value.scoreMaximum, 1, MAX_SCORE_MAXIMUM)) {
    return `The score maximum is a whole number from 1 to ${MAX_SCORE_MAXIMUM}`;
  }
  const spendable = value.abilities.length * Number(value.maxPerAbility);
  if (value.abilities.length && points > spendable) {
    return `${points} points can't be spent on ${value.abilities.length} ${
      value.abilities.length === 1 ? "ability" : "abilities"
    } at ${value.maxPerAbility} per ability`;
  }
  return true;
};

/**
 * Form check matching the API's rules for prerequisites. Returns true, or the
 * first problem.
 */
export const validateFeatPrerequisites = (
  value: FeatPrerequisitesFormData,
  maxLevel: number,
): true | string => {
  if (value.minLevel.trim() && !isWhole(value.minLevel, 1, maxLevel)) {
    return `The prerequisite level is a whole number from 1 to ${maxLevel}`;
  }
  if (value.hasAbilityScores) {
    if (!value.abilityScores.abilities.length) return "Choose at least one ability for the ability score prerequisite";
    if (!isWhole(value.abilityScores.minimum, 1, MAX_ABILITY_SCORE_MINIMUM)) {
      return `The minimum score is a whole number from 1 to ${MAX_ABILITY_SCORE_MINIMUM}`;
    }
  }
  return true;
};
