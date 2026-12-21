import { AbilityScoreIncreaseType } from "@mod20/types";
import { joinNames } from "./joinNames";

const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const word = (count: number) => NUMBER_WORDS[count] ?? String(count);

/**
 * The ways points can be spread: amounts per ability, largest first, each at
 * most maxPerAbility, over at most `slots` abilities. Fewest abilities first:
 * 2 points (max 2) gives [2], then [1, 1].
 */
const spreads = (points: number, maxPerAbility: number, slots: number): number[][] => {
  const found: number[][] = [];
  const walk = (left: number, cap: number, parts: number[]) => {
    if (left === 0) {
      found.push(parts);
      return;
    }
    if (parts.length === slots) return;
    for (let amount = Math.min(cap, left); amount >= 1; amount--) walk(left - amount, amount, [...parts, amount]);
  };
  walk(points, maxPerAbility, []);
  return found;
};

// [2, 1, 1] as { amount: 2, count: 1 }, { amount: 1, count: 2 }
const groups = (spread: number[]) =>
  spread.reduce<Array<{ amount: number; count: number }>>((all, amount) => {
    const last = all[all.length - 1];
    if (last?.amount === amount) last.count++;
    else all.push({ amount, count: 1 });
    return all;
  }, []);

// Any ability: "one ability score by 2", "two by 1", "one by 2 and another by 1"
const anyAbilitySpread = (spread: number[], isFirst: boolean) =>
  groups(spread)
    .map(({ amount, count }, index) => {
      if (index > 0) return `${count === 1 ? "another" : `${word(count)} others`} by ${amount}`;
      const noun = isFirst ? ` ability ${count === 1 ? "score" : "scores"}` : "";
      return `${word(count)}${noun} by ${amount}`;
    })
    .join(" and ");

// Listed abilities: "+2 to one and +1 to another", "+1 to all three"
const listedSpread = (spread: number[], abilityCount: number) =>
  groups(spread)
    .map(({ amount, count }, index) => {
      const target =
        count === abilityCount
          ? abilityCount === 2
            ? "both"
            : `all ${word(abilityCount)}`
          : count === 1
            ? index === 0
              ? "one"
              : "another"
            : word(count);
      return `+${amount} to ${target}`;
    })
    .join(" and ");

/**
 * An ability score increase as 5e writes it:
 * - any ability: "Increase one ability score by 2, or two by 1 (max 20)"
 * - one way to spend it: "Increase your Strength or Dexterity by 1 (max 20)"
 * - listed abilities, several ways (backgrounds): "Strength, Dexterity,
 *   Constitution: +2 to one and +1 to another, or +1 to all three"
 */
export const formatAbilityScoreIncrease = ({
  abilities,
  points,
  maxPerAbility,
  scoreMaximum,
}: AbilityScoreIncreaseType): string => {
  const max = ` (max ${scoreMaximum})`;

  if (abilities.length === 0) {
    const ways = spreads(points, maxPerAbility, points).map((spread, index) => anyAbilitySpread(spread, index === 0));
    return `Increase ${ways.join(", or ")}${max}`;
  }

  const names = abilities.map((ability) => ability.name);
  const ways = spreads(points, maxPerAbility, abilities.length);
  if (ways.length === 1) {
    const [spread] = ways;
    // One ability gains everything: "your Strength or Dexterity by 1"
    if (spread.length === 1) return `Increase your ${joinNames(names, "or")} by ${spread[0]}${max}`;
    // Every listed ability gains the same: "your Strength and Dexterity by 1"
    if (spread.length === names.length && spread.every((amount) => amount === spread[0])) {
      return `Increase your ${joinNames(names, "and")} by ${spread[0]}${max}`;
    }
  }
  return `${names.join(", ")}: ${ways.map((spread) => listedSpread(spread, names.length)).join(", or ")}`;
};
