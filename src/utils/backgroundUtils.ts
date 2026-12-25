import { AbilityScoreIncreaseType, BackgroundListSummary, BackgroundType, FeatGrantType, ProficiencyCategory } from "@mod20/types";
import { formatAbilityScoreIncrease } from "./abilityScoreIncrease";
import { joinNames } from "./joinNames";
import { formatProficiencyGrant } from "./proficiencyUtils";

/**
 * Proficiency rows of a background, in the order 2024 lists them. Skills and
 * a tool are the 2024 grants; the others show only when a background has them.
 */
export const BACKGROUND_PROFICIENCY_ROWS: Array<{ category: ProficiencyCategory; label: string }> = [
  { category: "skill", label: "Skill Proficiencies" },
  { category: "tool", label: "Tool Proficiency" },
  { category: "weapon", label: "Weapon Proficiencies" },
  { category: "armor", label: "Armor Training" },
  { category: "language", label: "Languages" },
];

/**
 * A background's ability scores as 2024 lists them: "Intelligence, Wisdom,
 * Charisma". With no listed abilities, the increase itself ("Increase one
 * ability score by 2, or two by 1 (max 20)").
 */
export const formatBackgroundAbilities = (increase: AbilityScoreIncreaseType): string =>
  increase.abilities.length
    ? increase.abilities.map((ability) => ability.name).join(", ")
    : formatAbilityScoreIncrease(increase);

/**
 * A background summary at a glance, for cards and table rows: its ability
 * scores ("Intelligence, Wisdom, Charisma") and the feats it grants ("Magic
 * Initiate"). Empty when it has none listed.
 */
export const formatBackgroundSummary = (background: BackgroundListSummary): { abilities: string; feats: string } => ({
  abilities: background.abilities.map((ability) => ability.name).join(", "),
  feats: joinNames(
    background.feats.map((feat) => feat.name),
    "and",
  ),
});

/**
 * A background's grants of one category as text: "Insight, Religion",
 * "Choose 1: any Artisan's Tools". Empty when it has none.
 */
export const formatBackgroundProficiencies = (background: BackgroundType, category: ProficiencyCategory): string =>
  background.proficiencies
    .filter((grant) => grant.category === category)
    .map(formatProficiencyGrant)
    .join("; ");

/**
 * A feat grant in a few words, for cards: "Magic Initiate", "Alert and
 * Lucky", "Choose an Origin feat", "Choose 2: Archery or Defense"
 */
export const formatFeatGrantBrief = (
  grant: FeatGrantType,
  // What the system calls feats: { singular: "feat", plural: "feats" }
  featLabels: { singular: string; plural: string },
): string => {
  if (grant.type === "fixed") return joinNames(grant.feats.map((feat) => feat.name), "and");
  const count = grant.count.type === "fixed" ? grant.count.value : null;
  if (grant.feats?.length) {
    return `Choose ${count ?? "some"}: ${joinNames(grant.feats.map((feat) => feat.name), "or")}`;
  }
  const categories = joinNames(grant.categories.map((category) => category.name), "or");
  return count === 1
    ? `Choose ${/^[aeiou]/i.test(categories) ? "an" : "a"} ${categories} ${featLabels.singular}`
    : `Choose ${count ?? "some"} ${categories} ${featLabels.plural}`;
};
