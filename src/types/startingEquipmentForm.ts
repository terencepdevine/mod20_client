import { StartingEquipmentInput, StartingEquipmentType } from "@mod20/types";
import { newDraftKey } from "../utils/draftKey";

// The API's limits (mod20_api utils/startingEquipment.ts)
export const MAX_STARTING_EQUIPMENT_OPTIONS = 4;
export const STARTING_EQUIPMENT_LABEL_MAX_LENGTH = 10;
export const MAX_STARTING_EQUIPMENT_ITEMS = 30;
export const MAX_STARTING_EQUIPMENT_QUANTITY = 1000;
export const STARTING_EQUIPMENT_NOTE_MAX_LENGTH = 500;

/**
 * One starting equipment option in a form. key is the row's React key: the
 * option's id once saved, a draft key until then. Numbers are kept as the
 * inputs' text; an empty money amount is no money.
 */
export interface StartingEquipmentOptionFormData {
  key: string;
  id?: string;
  label: string;
  items: Array<{ item: string; quantity: string }>;
  moneyAmount: string;
  moneyCurrency: string; // SystemCurrency id
}

/** Starting equipment in a form; no options means none */
export interface StartingEquipmentFormData {
  options: StartingEquipmentOptionFormData[];
  note: string;
}

// "A", "B", ... for new options
const LABELS = "ABCDEFGHIJ";

/** A new option, labelled with the first free letter */
export const newStartingEquipmentOption = (
  taken: string[],
  displayCurrency: string,
): StartingEquipmentOptionFormData => ({
  key: newDraftKey(),
  label: [...LABELS].find((letter) => !taken.some((label) => label.trim().toUpperCase() === letter)) ?? "",
  items: [],
  moneyAmount: "",
  moneyCurrency: displayCurrency,
});

export const createStartingEquipmentFormData = (
  startingEquipment: StartingEquipmentType | undefined,
  displayCurrency: string,
): StartingEquipmentFormData => ({
  options:
    startingEquipment?.options.map((option) => ({
      key: option.id,
      id: option.id,
      label: option.label,
      items: option.items.map((entry) => ({ item: entry.item.id, quantity: String(entry.quantity) })),
      moneyAmount: option.money ? String(option.money.amount) : "",
      moneyCurrency: option.money?.currency ?? displayCurrency,
    })) ?? [],
  note: startingEquipment?.note ?? "",
});

/** The request for the form: null (none) when it has no options */
export const startingEquipmentFormToInput = ({
  options,
  note,
}: StartingEquipmentFormData): StartingEquipmentInput | null =>
  options.length === 0
    ? null
    : {
        options: options.map((option) => ({
          ...(option.id && { id: option.id }),
          label: option.label.trim(),
          items: option.items.map((entry) => ({ item: entry.item, quantity: Number(entry.quantity) })),
          ...(option.moneyAmount.trim() && {
            money: { amount: Number(option.moneyAmount), currency: option.moneyCurrency },
          }),
        })),
        ...(note.trim() && { note: note.trim() }),
      };

const isWholeNumber = (text: string, min: number, max: number) => {
  const value = Number(text);
  return text.trim() !== "" && Number.isInteger(value) && value >= min && value <= max;
};

/**
 * Form check matching the API's rules: unique labels of 1 to 10
 * characters, each option with items or money, quantities and money whole
 * numbers of 1 or more. Returns true, or the first problem.
 */
export const validateStartingEquipment = ({ options }: StartingEquipmentFormData): true | string => {
  const labels = options.map((option) => option.label.trim().toLowerCase());
  for (const [index, option] of options.entries()) {
    const label = option.label.trim();
    if (!label || label.length > STARTING_EQUIPMENT_LABEL_MAX_LENGTH) {
      return `Option ${index + 1} needs a label of 1 to ${STARTING_EQUIPMENT_LABEL_MAX_LENGTH} characters`;
    }
    if (labels.indexOf(label.toLowerCase()) !== index) return `Two options are labelled "${label}"`;
    if (!option.items.length && !option.moneyAmount.trim()) return `Option ${label} needs items, money or both`;
    if (option.items.some((entry) => !isWholeNumber(entry.quantity, 1, MAX_STARTING_EQUIPMENT_QUANTITY))) {
      return `Option ${label}: quantities are whole numbers from 1 to ${MAX_STARTING_EQUIPMENT_QUANTITY}`;
    }
    if (option.moneyAmount.trim() && !isWholeNumber(option.moneyAmount, 1, 1_000_000)) {
      return `Option ${label}: money is a whole number of 1 or more`;
    }
  }
  return true;
};
