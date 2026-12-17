// Match the API's limits (mod20_api utils/systemGameplay.ts)
export const MAX_LEVEL_MIN = 1;
export const MAX_LEVEL_MAX = 100;
// The range of one level's bonus (a value, not a level)
export const PROFICIENCY_BONUS_MIN = 0;
export const PROFICIENCY_BONUS_MAX = 20;

// 5e defaults: the only place 20 stands for a level. Everything else uses the
// system's gameplay.maxLevel (1 to 100).
const FIVE_E_MAX_LEVEL = 20;

/**
 * The 5e proficiency bonus for every level up to maxLevel: 2 + floor((level -
 * 1) / 4) for levels 1-20, repeating the last value past 20. A max level of 5
 * gives [2, 2, 2, 2, 3]. Mirrors the API's defaultProficiencyBonus (the same
 * default it gives new systems), which this app can't import.
 */
export const default5eProficiencyBonus = (maxLevel: number): number[] =>
  Array.from(
    { length: maxLevel },
    (_, index) => 2 + Math.floor((Math.min(index + 1, FIVE_E_MAX_LEVEL) - 1) / 4),
  );

/**
 * Fits a progression to maxLevel like the API does when the max level
 * changes: extra levels repeat the last value, levels past it are dropped.
 */
export const fitProficiencyBonus = (values: number[], maxLevel: number): number[] =>
  values.length >= maxLevel
    ? values.slice(0, maxLevel)
    : [...values, ...Array(maxLevel - values.length).fill(values[values.length - 1] ?? 2)];

export const isMaxLevel = (value: unknown): value is number =>
  Number.isInteger(value) &&
  (value as number) >= MAX_LEVEL_MIN &&
  (value as number) <= MAX_LEVEL_MAX;
