// "A", "A and B", "A, B and C" (or "or")
export const joinNames = (names: string[], conjunction: "and" | "or"): string =>
  names.length > 1
    ? `${names.slice(0, -1).join(", ")} ${conjunction} ${names[names.length - 1]}`
    : names.join("");
