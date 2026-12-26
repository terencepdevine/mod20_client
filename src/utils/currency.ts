import { Price, SystemGameplay } from "@mod20/types";

/**
 * A price as text in the system's display currency: 15 GP, 1 PP as "10 GP".
 * A price that isn't a whole amount of the display currency keeps its own
 * (5 SP stays "5 SP", not "0.05 GP"). Prices point at one of the system's
 * currencies (the API refuses to remove one in use).
 */
export const formatPrice = (
  price: Price,
  { currencies, displayCurrency }: Pick<SystemGameplay, "currencies" | "displayCurrency">,
): string => {
  const own = currencies.find((currency) => currency.id === price.currency);
  if (!own) return `${price.amount.toLocaleString()} ?`;

  const display = currencies.find((currency) => currency.id === displayCurrency);
  const value = price.amount * own.value; // In the smallest currency
  const shown = display && value % display.value === 0 ? display : own;
  return `${(value / shown.value).toLocaleString()} ${shown.abbreviation}`;
};

// The API's limits (mod20_api utils/currencyUnits.ts)
export const MAX_CURRENCIES = 10;
export const CURRENCY_NAME_MAX_LENGTH = 30;
// Currency and unit abbreviations
export const ABBREVIATION_MAX_LENGTH = 5;
export const UNIT_NAME_MAX_LENGTH = 20;
// How many distance units one long distance unit is (mod20_api utils/currencyUnits.ts)
export const PER_DISTANCE_MIN = 2;
export const PER_DISTANCE_MAX = 999999;
