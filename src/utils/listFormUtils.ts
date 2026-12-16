import { generateSlug } from "./slugUtils";

// Matches the API's limit for list item names (system lists, abilities, skills)
export const LIST_NAME_MAX_LENGTH = 40;

/**
 * Validates one name in an admin list form. Names must be unique once
 * slugified ("Sleight of Hand" and "sleight-of-hand" clash), matching the API.
 */
export const validateListName = (
  names: string[],
  index: number,
): true | string => {
  const trimmed = names[index]?.trim() ?? "";
  if (!trimmed) return "Name is required";
  const slug = generateSlug(trimmed);
  if (!slug) return "Name needs at least one letter or number";
  const clash = names.find(
    (name, otherIndex) =>
      otherIndex !== index && generateSlug(name.trim()) === slug,
  );
  return clash ? `Same name as "${clash.trim()}"` : true;
};
