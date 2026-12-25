/**
 * Utility functions for form data transformation
 */
import { LanguageType } from "@mod20/types";
import type { LanguageFormData } from "../types/adminTypes";

/**
 * Returns a shallow copy of obj without the given keys
 */
export const omitKeys = <T extends object, K extends keyof T>(
  obj: T,
  keys: readonly K[],
): Omit<T, K> => {
  const result = { ...obj };
  keys.forEach((key) => delete result[key]);
  return result;
};

/**
 * Formats languages array for form usage
 */
export const formatLanguagesForForm = (
  languages: LanguageType[] = [],
): LanguageFormData[] =>
  languages.map((language, index) => ({
    id: language.id, // Preserve the ID for existing languages
    key: language.id,
    name: language.name || "",
    description: language.description || "",
    order: language.order !== undefined ? language.order : index,
    category: language.category ?? "", // "" for none
  }));

/**
 * Generates an abbreviation from a name (first 3 letters, uppercase)
 */
export const generateAbbreviation = (name: string): string => {
  if (!name || typeof name !== 'string') return '';
  return name.trim().substring(0, 3).toUpperCase();
};

/**
 * Gets the display abbreviation for an ability (uses abbr field or generates from name)
 */
export const getAbilityAbbreviation = (ability: { name?: string; abbr?: string }): string => {
  if (ability.abbr && ability.abbr.trim()) {
    return ability.abbr.trim().toUpperCase();
  }
  return generateAbbreviation(ability.name || '');
};

type NestedRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is NestedRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * A copy of obj with value at a dot path ("introduction.thumbnailImageId").
 * Objects along the path are copied, never changed, so cached data stays
 * as it was.
 */
const withNestedValue = (obj: NestedRecord, path: string, value: unknown): NestedRecord => {
  const [key, ...rest] = path.split('.');
  if (!rest.length) return { ...obj, [key]: value };
  const child = obj[key];
  return { ...obj, [key]: withNestedValue(isRecord(child) ? child : {}, rest.join('.'), value) };
};

/**
 * Creates system data with local changes for MediaLibrary
 * Handles nested keys like "introduction.thumbnailImageId"
 */
export const mergeLocalChanges = <T extends object>(
  entity: T | null,
  localChanges: NestedRecord
): T | null => {
  if (!entity) return null;

  const merged = Object.entries(localChanges).reduce(
    (result, [key, value]) => withNestedValue(result, key, value),
    { ...entity } as NestedRecord
  );
  // Same shape as entity: only the changed paths differ
  return merged as T;
};

/**
 * Converts flat keys with dot notation to nested object structure
 * Example: { "introduction.thumbnailImageId": "123" } => { introduction: { thumbnailImageId: "123" } }
 */
export const expandNestedKeys = (flatObject: NestedRecord): NestedRecord =>
  Object.entries(flatObject).reduce<NestedRecord>((result, [key, value]) => withNestedValue(result, key, value), {});

