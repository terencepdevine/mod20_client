/**
 * Utility functions for form data transformation
 */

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
 * Formats abilities array for form usage
 */
export const formatAbilitiesForForm = (abilities: any[] = []) =>
  abilities.map((ability, index) => ({
    id: ability.id, // Preserve the ID for existing abilities
    name: ability.name || "",
    description: ability.description || "",
    abbr: ability.abbr || "",
    order: ability.order !== undefined ? ability.order : index,
  }));

/**
 * Formats skills array for form usage
 */
export const formatSkillsForForm = (skills: any[] = []) =>
  skills.map((skill) => ({
    id: skill.id, // Preserve the ID for existing skills
    name: skill.name || "",
    description: skill.description || "",
    relatedAbility: skill.relatedAbility?.id || skill.relatedAbility || "",
  }));

/**
 * Formats languages array for form usage
 */
export const formatLanguagesForForm = (languages: any[] = []) =>
  languages.map((language, index) => ({
    id: language.id, // Preserve the ID for existing languages
    name: language.name || "",
    description: language.description || "",
    order: language.order !== undefined ? language.order : index,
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

/**
 * Sets a nested value in an object using dot notation
 */
const setNestedValue = (obj: any, path: string, value: any): any => {
  const keys = path.split('.');
  const lastKey = keys.pop()!;
  const target = keys.reduce((current, key) => {
    if (!current[key]) current[key] = {};
    return current[key];
  }, obj);
  target[lastKey] = value;
  return obj;
};

/**
 * Creates system data with local changes for MediaLibrary
 * Handles nested keys like "introduction.thumbnailImageId"
 */
export const mergeLocalChanges = <T extends Record<string, any>>(
  entity: T | null,
  localChanges: Record<string, any>
): T | null => {
  if (!entity) return null;

  const merged = { ...entity };

  // Handle each local change, supporting nested keys
  Object.keys(localChanges).forEach(key => {
    if (key.includes('.')) {
      // Nested key - use setNestedValue
      setNestedValue(merged, key, localChanges[key]);
    } else {
      // Flat key - simple assignment
      merged[key] = localChanges[key];
    }
  });

  return merged;
};

/**
 * Converts flat keys with dot notation to nested object structure
 * Example: { "introduction.thumbnailImageId": "123" } => { introduction: { thumbnailImageId: "123" } }
 */
export const expandNestedKeys = (flatObject: Record<string, any>): Record<string, any> => {
  const result: Record<string, any> = {};

  Object.keys(flatObject).forEach(key => {
    if (key.includes('.')) {
      setNestedValue(result, key, flatObject[key]);
    } else {
      result[key] = flatObject[key];
    }
  });

  return result;
};

