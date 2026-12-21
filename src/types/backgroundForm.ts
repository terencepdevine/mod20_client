import { BackgroundInput, BackgroundType, DownloadableFileType } from "@mod20/types";
import {
  FeatGrantFormData,
  featGrantToFormData,
  featGrantToInput,
  ProficiencyGrantFormData,
  proficiencyGrantToFormData,
  proficiencyGrantToInput,
} from "./adminTypes";
import {
  AbilityScoreIncreaseFormData,
  abilityScoreIncreaseFormToInput,
  abilityScoreIncreaseToFormData,
} from "./featForm";
import {
  createStartingEquipmentFormData,
  StartingEquipmentFormData,
  startingEquipmentFormToInput,
} from "./startingEquipmentForm";

// The API's limits (mod20_api utils/backgroundInput.ts)
export const BACKGROUND_NAME_MIN_LENGTH = 2;
export const BACKGROUND_NAME_MAX_LENGTH = 60;

// The 2024 background increase: 3 points over its three abilities, at most
// 2 to one, up to 20. The abilities are chosen per background.
export const BACKGROUND_ABILITY_SCORE_INCREASE: AbilityScoreIncreaseFormData = {
  abilities: [],
  points: "3",
  maxPerAbility: "2",
  scoreMaximum: "20",
};

export interface BackgroundFormData {
  name: string;
  introduction: string;
  abilityScoreIncrease: AbilityScoreIncreaseFormData | null; // null: none
  featGrants: FeatGrantFormData[];
  proficiencies: ProficiencyGrantFormData[];
  startingEquipment: StartingEquipmentFormData; // No options means none
  characterSheets: DownloadableFileType[];
}

/**
 * Form data for a background, or for a new one: the 2024 ability score
 * increase (abilities to pick) and nothing else granted yet
 */
export const createBackgroundFormData = (
  background: BackgroundType | undefined,
  displayCurrency: string,
): BackgroundFormData => ({
  name: background?.name ?? "",
  introduction: background?.introduction ?? "",
  abilityScoreIncrease: background
    ? abilityScoreIncreaseToFormData(background.abilityScoreIncrease)
    : BACKGROUND_ABILITY_SCORE_INCREASE,
  featGrants: background?.featGrants.map(featGrantToFormData) ?? [],
  proficiencies: background?.proficiencies.map(proficiencyGrantToFormData) ?? [],
  startingEquipment: createStartingEquipmentFormData(background?.startingEquipment, displayCurrency),
  characterSheets: background?.characterSheets ?? [],
});

export const backgroundFormToInput = (data: BackgroundFormData): BackgroundInput => ({
  name: data.name.trim(),
  introduction: data.introduction,
  abilityScoreIncrease: abilityScoreIncreaseFormToInput(data.abilityScoreIncrease),
  featGrants: data.featGrants.map(featGrantToInput),
  proficiencies: data.proficiencies.map(proficiencyGrantToInput),
  startingEquipment: startingEquipmentFormToInput(data.startingEquipment),
  characterSheets: data.characterSheets,
});
