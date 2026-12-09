import React from "react";
import { RaceLineageType } from "@mod20/types";
import "./LineageTable.scss";

interface LineageTableProps {
  lineage: RaceLineageType;
}

/**
 * A lineage choice as a table: a row per option and a column per level any
 * option gains something at (e.g. Elven Lineage: Level 1, Level 3, Level 5).
 */
export const LineageTable: React.FC<LineageTableProps> = ({ lineage }) => {
  const levels = [
    ...new Set(lineage.options.flatMap((option) => option.levels.map(({ level }) => level))),
  ].sort((a, b) => a - b);

  return (
    <div className="lineage-table">
      <table className="lineage-table__table">
        <thead>
          <tr>
            <th scope="col">{lineage.name}</th>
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
              {levels.map((level) => (
                <td key={level}>
                  {option.levels.find((entry) => entry.level === level)?.text ?? "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
