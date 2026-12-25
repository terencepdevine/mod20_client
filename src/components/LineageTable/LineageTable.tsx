import React from "react";
import { Link } from "react-router-dom";
import { RaceLineageLevel, RaceLineageType } from "@mod20/types";
import { PowerGrantText } from "../PowerGrantText";
import { formatLineageCastingAbilities, lineageEffectColumns } from "../../utils/raceDisplay";
import "./LineageTable.scss";

interface LineageTableProps {
  lineage: RaceLineageType;
  systemSlug: string; // For links to granted powers
}

// A level's text, then its granted powers: specific powers as links (the
// text already says how they're cast), choices in full
const LevelCell: React.FC<{ entry: RaceLineageLevel; systemSlug: string }> = ({ entry, systemSlug }) => (
  <>
    {entry.text}
    {entry.powerGrants.map((grant, index) =>
      grant.type === "fixed" ? (
        <span key={index} className="lineage-table__powers">
          {grant.powers.map((granted, at) => (
            <React.Fragment key={granted.power.id}>
              {at > 0 && ", "}
              <Link to={`/systems/${systemSlug}/powers/${grant.powerSystem.slug}/${granted.power.slug}`}>
                {granted.power.name}
              </Link>
            </React.Fragment>
          ))}
        </span>
      ) : (
        <span key={index} className="lineage-table__powers">
          <PowerGrantText grant={grant} systemSlug={systemSlug} columns={[]} />
        </span>
      ),
    )}
  </>
);

/**
 * A lineage choice as a table: a row per option, a column per mechanic some
 * option has (Resistance, Senses, Speed, Proficiencies, generated from the
 * data), and a column per level any option gains something at (e.g. Elven
 * Lineage: Level 1, Level 3, Level 5). The spellcasting ability choice, when
 * set, follows the table.
 */
export const LineageTable: React.FC<LineageTableProps> = ({ lineage, systemSlug }) => {
  const levels = [
    ...new Set(lineage.options.flatMap((option) => option.levels.map(({ level }) => level))),
  ].sort((a, b) => a - b);
  const effects = lineageEffectColumns(lineage);
  const castingAbilities = formatLineageCastingAbilities(lineage);

  return (
    <div className="lineage-table">
      <table className="lineage-table__table">
        <thead>
          <tr>
            <th scope="col">{lineage.name}</th>
            {effects.map(({ label }) => (
              <th key={label} scope="col">
                {label}
              </th>
            ))}
            {levels.map((level) => (
              <th key={level} scope="col">
                Level {level}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lineage.options.map((option) => (
            <tr key={option.id}>
              <th scope="row" className="lineage-table__option">
                {option.name}
                {option.description && (
                  <span className="lineage-table__option-description">
                    {option.description}
                  </span>
                )}
              </th>
              {effects.map(({ label, cell }) => (
                <td key={label}>{cell(option) || "—"}</td>
              ))}
              {levels.map((level) => {
                const entry = option.levels.find((other) => other.level === level);
                return <td key={level}>{entry ? <LevelCell entry={entry} systemSlug={systemSlug} /> : "—"}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {castingAbilities && (
        <p className="lineage-table__casting text-s">
          Spellcasting ability: {castingAbilities}, chosen when you pick the option.
        </p>
      )}
    </div>
  );
};
