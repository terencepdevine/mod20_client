import React from "react";
import { Link } from "react-router-dom";
import { PowerGrantType, RoleColumn } from "@mod20/types";

import { useCastingLabels } from "../../hooks/useCastingLabels";
import { CastingLabels } from "../../utils/castingLabels";
import { formatFeatureUses } from "../../utils/featureUtils";
import { formatScalingAmount } from "../../utils/scalingAmount";
import "./PowerGrantText.scss";

interface PowerGrantTextProps {
  grant: PowerGrantType;
  systemSlug: string;
  columns: Pick<RoleColumn, "id" | "name">[]; // Column counts and uses name a role column
}

type ChoiceGrant = Extract<PowerGrantType, { type: "choice" }>;

// Parts joined as 5e writes lists: "A", "A and B", "A, B and C" (or "or")
const joinParts = (parts: React.ReactNode[], conjunction: "and" | "or"): React.ReactNode =>
  parts.map((part, index) => (
    <React.Fragment key={index}>
      {index > 0 && (index === parts.length - 1 ? ` ${conjunction} ` : ", ")}
      {part}
    </React.Fragment>
  ));

const joinText = (parts: string[], conjunction: "and" | "or") =>
  parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} ${conjunction} ${parts[parts.length - 1]}`;

/**
 * What a choice picks, in the power system's words: "Cantrips", "Level 1
 * Spells", "Evocation or Abjuration Level 1 Ritual Spells"
 */
const choiceNoun = (filter: ChoiceGrant["filter"], words: CastingLabels, one: boolean) => {
  const tiers = filter.tiers ?? [];
  const onlyTierZero = tiers.length === 1 && tiers[0] === 0 && words.hasTierZero;
  const noun = onlyTierZero
    ? one
      ? words.tierName(0)
      : words.tierZeroPlural
    : one
      ? words.power
      : words.powers;
  return [
    onlyTierZero ? "" : joinText(tiers.map(words.tierName), "or"),
    joinText((filter.categories ?? []).map((category) => category.name), "or"),
    filter.ritual ? words.ritual : "",
    noun,
  ]
    .filter(Boolean)
    .join(" ");
};

/** How the granted powers are cast on their own, as sentences */
const castingNote = (grant: PowerGrantType, words: CastingLabels, columns: PowerGrantTextProps["columns"]) => {
  const { casting } = grant;
  if (!casting) return "";
  const one =
    grant.type === "fixed" ? grant.powers.length === 1 : grant.count.type === "fixed" && grant.count.value === 1;
  const them = one ? "it" : "them";
  return [
    casting.uses && formatFeatureUses(casting.uses, columns),
    casting.withoutResource && `You can cast ${them} without spending a ${words.name} resource.`,
    casting.ability === "choice"
      ? `Choose your ${words.castingAbility} for ${them} when you gain this.`
      : casting.ability && `${words.castingAbility} for ${them}: ${casting.ability.name}.`,
  ]
    .filter(Boolean)
    .join(" ");
};

/**
 * A power grant, worded from its power system's labels, linking each power
 * and power list:
 * - fixed, with levels: a Level / Spells table ("You always have these
 *   Spells prepared:")
 * - fixed: "You always have the Light Spell prepared."
 * - choice: "Choose 2 Cantrips from the Cleric, Druid or Wizard spell list."
 * then how they're cast on their own (uses, without a resource, ability).
 */
export const PowerGrantText: React.FC<PowerGrantTextProps> = ({ grant, systemSlug, columns }) => {
  const words = useCastingLabels(grant.powerSystem);
  const powersPath = `/systems/${systemSlug}/powers/${grant.powerSystem.slug}`;
  const note = castingNote(grant, words, columns);
  const prepared = words.lower(grant.powerSystem.labels.prepared);

  if (grant.type === "fixed") {
    const link = (power: (typeof grant.powers)[number]["power"]) => (
      <Link key={power.id} to={`${powersPath}/${power.slug}`}>
        {power.name}
      </Link>
    );
    const leveled = grant.powers.some((entry) => entry.minLevel !== undefined);
    const one = grant.powers.length === 1;
    const noun = one ? words.power : words.powers;
    const gain = grant.alwaysPrepared ? "You always have" : "You gain";
    const after = grant.alwaysPrepared ? ` ${prepared}` : "";

    if (!leveled) {
      return (
        <p className="power-grant-text">
          {gain} the {joinParts(grant.powers.map((entry) => link(entry.power)), "and")} {noun}
          {after}. {note}
        </p>
      );
    }

    // One row per level, in order; powers without a level come with the grant
    const levels = [...new Set(grant.powers.map((entry) => entry.minLevel))].sort(
      (a, b) => (a ?? 0) - (b ?? 0),
    );
    return (
      <div className="power-grant-text">
        <p>
          {gain} these {words.powers}
          {after} once you reach the level shown:
        </p>
        <table className="power-grant-text__table">
          <thead>
            <tr>
              <th scope="col">Level</th>
              <th scope="col">{words.powers}</th>
            </tr>
          </thead>
          <tbody>
            {levels.map((level) => (
              <tr key={level ?? "any"}>
                <td>{level ?? "—"}</td>
                <td>
                  {joinParts(
                    grant.powers.filter((entry) => entry.minLevel === level).map((entry) => link(entry.power)),
                    "and",
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {note && <p>{note}</p>}
      </div>
    );
  }

  return (
    <p className="power-grant-text">
      <ChoiceText
        grant={grant}
        words={words}
        prepared={prepared}
        systemSlug={systemSlug}
        columns={columns}
        powersPath={powersPath}
      />
      {note && ` ${note}`}
    </p>
  );
};

interface ChoiceTextProps {
  grant: ChoiceGrant;
  words: CastingLabels;
  prepared: string; // The power system's word, lowercase
  systemSlug: string;
  columns: PowerGrantTextProps["columns"];
  powersPath: string;
}

// "Choose 2 Cantrips from the Cleric, Druid or Wizard spell list."
const ChoiceText: React.FC<ChoiceTextProps> = ({ grant, words, prepared, systemSlug, columns, powersPath }) => {
  const fixedCount = grant.count.type === "fixed" ? grant.count.value : null;
  const noun = choiceNoun(grant.filter, words, fixedCount === 1);
  const number = fixedCount === null ? ` (number: ${formatScalingAmount(grant.count, columns)})` : "";
  const lists = [
    ...(grant.filter.roles ?? []).map((role) => (
      <Link key={role.id} to={`/systems/${systemSlug}/roles/${role.slug}`}>
        {role.name}
      </Link>
    )),
    ...(grant.filter.subroles ?? []).map((subrole) => (
      <Link key={subrole.id} to={`/systems/${systemSlug}/roles/${subrole.role.slug}/subroles/${subrole.slug}`}>
        {subrole.name}
      </Link>
    )),
  ];
  const listNoun = `${words.lower(words.power)} list`;

  return (
    <>
      Choose {fixedCount !== null ? `${fixedCount} ` : ""}
      <Link to={powersPath}>{noun}</Link>
      {number}
      {lists.length > 0 && (
        <>
          {" "}
          from the {joinParts(lists, "or")} {listNoun}
        </>
      )}
      .{grant.alwaysPrepared && ` You always have ${fixedCount === 1 ? "it" : "them"} ${prepared}.`}
    </>
  );
};
