import { SystemListItemType, SystemUnit } from "@mod20/types";

// A size's number as the rules print it: 2.5 is "2½", 10 is "10"
const sizeNumber = (value: number): string => {
  const whole = Math.floor(value);
  if (value - whole === 0.5) return `${whole || ""}½`;
  return String(value);
};

/** The square a size occupies: "10 by 10 feet", "2½ by 2½ feet" */
export const spaceText = (space: number, unit: Pick<SystemUnit, "name" | "plural">): string =>
  `${sizeNumber(space)} by ${sizeNumber(space)} ${space === 1 ? unit.name : unit.plural}`;

/** A size's carrying capacity multiplier: "×2 carrying capacity" */
export const carryText = (carryMultiplier: number): string => `×${sizeNumber(carryMultiplier)} carrying capacity`;

/**
 * What a size item gives, for a picker: "10 by 10 feet, ×2 carrying
 * capacity". Empty when the size has neither.
 */
export const sizeDetailText = (
  size: Pick<SystemListItemType, "space" | "carryMultiplier">,
  unit: Pick<SystemUnit, "name" | "plural">,
): string =>
  [size.space !== undefined && spaceText(size.space, unit), size.carryMultiplier !== undefined && carryText(size.carryMultiplier)]
    .filter(Boolean)
    .join(", ");
