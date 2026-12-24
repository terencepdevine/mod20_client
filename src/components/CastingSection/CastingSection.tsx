import React from "react";
import { PowerCastingType, PowerSystemType, RoleColumn, ScalingAmountType } from "@mod20/types";

import { Heading } from "../Heading";
import { useCastingLabels } from "../../hooks/useCastingLabels";
import { hasText } from "../../utils/htmlUtils";
import { joinNames } from "../../utils/joinNames";
import { withArticle } from "../../utils/roleUtils";
import "./CastingSection.scss";

interface CastingSectionProps {
  id: string; // Page anchor
  casting: PowerCastingType;
  // The full power system, for the table's unit and recharge and the
  // formulas; while it loads, those parts are left out
  powerSystem?: PowerSystemType;
  columns: Pick<RoleColumn, "id" | "name">[]; // The role's (column amounts)
}

/**
 * "3 cantrips", "cantrips equal to your Wisdom modifier", "the number of
 * cantrips in the Cantrips column of the class table". noun is lowercase.
 */
const amountPhrase = (amount: ScalingAmountType, noun: string, columns: Pick<RoleColumn, "id" | "name">[]) => {
  switch (amount.type) {
    case "fixed":
      return `${amount.value} ${noun}`;
    case "proficiencyBonus":
      return `${noun} equal to your Proficiency Bonus`;
    case "abilityModifier":
      return `${noun} equal to your ${amount.ability.name} modifier${amount.minimum ? ` (minimum ${amount.minimum})` : ""}`;
    case "column": {
      const column = columns.find((roleColumn) => roleColumn.id === amount.column);
      return `the number of ${noun} in the ${column?.name ?? "matching"} column of the class table`;
    }
    case "level":
      return `${noun} equal to ${amount.multiplier === 1 ? "your level" : `${amount.multiplier} times your level`}`;
  }
};

/**
 * One casting entry of a role or subrole, titled with the power system's
 * name ("Spellcasting", "Hacking"): tier 0 powers, the resource, prepared
 * powers and changing them, the casting ability and formulas, rituals,
 * focus and book. Every word comes from the power system's labels and the
 * entry. Interim layout; redesigned from Figma later.
 */
export const CastingSection: React.FC<CastingSectionProps> = ({ id, casting, powerSystem, columns }) => {
  const words = useCastingLabels(casting.powerSystem);
  const powers = words.lower(words.powers);
  const table = powerSystem?.resourceTables.find((resourceTable) => resourceTable.id === casting.resourceTable.id);
  const ability = casting.ability.name;

  const resourceText = (): string | null => {
    if (!table || !powerSystem) return null;
    const recharge = `You regain them when you finish ${words.recharge(table.recharge)}.`;
    switch (table.kind) {
      case "slots":
        return `The ${table.name} table shows how many ${words.lower(words.resourceName(table))} you have to cast your ${powers} of ${words.lower(words.tierName(1))} and higher. ${recharge}`;
      case "singleTier":
        return `The ${table.name} table shows how many ${words.lower(words.resourceName(table))} you have and their ${words.lower(powerSystem.labels.tier)}; all of them are the same ${words.lower(powerSystem.labels.tier)}. ${recharge}`;
      case "pool":
        return `You have the ${table.unit} shown in the ${table.name} table. A ${words.lower(words.power)} costs ${table.unit} by its ${words.lower(powerSystem.labels.tier)}: ${table.tierCosts
          .map((cost, tier) => `${words.tierName(tier + 1)} ${cost}`)
          .join(", ")}. You regain all of them when you finish ${words.recharge(table.recharge)}.`;
      case "capacity":
        return `The ${table.name} table shows your ${table.unit}: how much your active ${powers} can take up at once. An active ${words.lower(words.power)} takes up ${table.unit} equal to its ${words.lower(powerSystem.labels.tier)}. ${recharge}`;
    }
  };

  const formulas = powerSystem?.formulas;
  const formulaParts = (addAbility: boolean, addProficiencyBonus: boolean) => [
    ...(addAbility ? [`your ${ability} modifier`] : []),
    ...(addProficiencyBonus ? ["your Proficiency Bonus"] : []),
  ];
  const { changePrepared } = casting;

  const paragraphs: Array<{ title: string; text: React.ReactNode }> = [
    ...(casting.tierZero && words.hasTierZero
      ? [{ title: words.tierZeroPlural, text: `You know ${amountPhrase(casting.tierZero, words.lower(words.tierZeroPlural), columns)}.` }]
      : []),
    ...(table ? [{ title: words.resourceName(table), text: resourceText() }] : []),
    {
      title: words.preparedPowers,
      text: `You have ${amountPhrase(casting.prepared, words.lower(words.preparedPowers), columns)}. ${words.changeWhen(changePrepared.when)}, you can replace ${
        changePrepared.count === "any"
          ? `any of your ${words.lower(words.preparedPowers)}`
          : `${changePrepared.count} of your ${words.lower(words.preparedPowers)}`
      } with others.`,
    },
    {
      title: words.castingAbility,
      text: (
        <>
          {ability} is your {words.lower(words.castingAbility)} for your {powers}.
          {formulas?.saveDC.enabled && (
            <span className="casting-section__formula">
              <strong>{words.saveDC}</strong> ={" "}
              {[String(formulas.saveDC.base), ...formulaParts(formulas.saveDC.addAbility, formulas.saveDC.addProficiencyBonus)].join(" + ")}
            </span>
          )}
          {formulas?.attack.enabled && (
            <span className="casting-section__formula">
              <strong>{words.attack}</strong> ={" "}
              {formulaParts(formulas.attack.addAbility, formulas.attack.addProficiencyBonus).join(" + ") || "0"}
            </span>
          )}
        </>
      ),
    },
    ...(casting.ritual !== "none" && words.ritual
      ? [
          {
            title: words.rituals,
            text:
              casting.ritual === "book"
                ? `You can cast a ${words.lower(words.power)} as a ${words.lower(words.ritual)} if it has the ${words.ritual} tag and is in your ${words.book}. It doesn't need to be ${words.lower(casting.powerSystem.labels.prepared)}.`
                : `You can cast a ${words.lower(words.power)} as a ${words.lower(words.ritual)} if it has the ${words.ritual} tag and is ${words.lower(casting.powerSystem.labels.prepared)}.`,
          },
        ]
      : []),
    ...(casting.focus.length && words.focus
      ? [
          {
            title: words.focus,
            text: `You can use ${joinNames(
              casting.focus.map((category) => withArticle(category.name)),
              "or",
            )} as a ${words.lower(words.focus)} for your ${powers}.`,
          },
        ]
      : []),
    ...(casting.book && words.book
      ? [{ title: words.book, text: `You keep a ${words.book} that holds your ${powers}.` }]
      : []),
  ];

  return (
    <section className="casting-section">
      <Heading size="medium" id={id}>
        {casting.powerSystem.name}
      </Heading>
      {casting.startLevel > 1 && (
        <p className="casting-section__start text-s">
          From level {casting.startLevel}
        </p>
      )}
      {hasText(casting.description) && (
        <div dangerouslySetInnerHTML={{ __html: casting.description as string }} />
      )}
      {paragraphs
        .filter((paragraph) => paragraph.text)
        .map((paragraph) => (
          <p key={paragraph.title}>
            <strong>{paragraph.title}.</strong> {paragraph.text}
          </p>
        ))}
    </section>
  );
};
