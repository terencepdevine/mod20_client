import React, { memo, useCallback, useRef, useState } from "react";
import { ResourceTableKind } from "@mod20/types";

import { Button } from "@mds/ui";
import { resourceCellProblem } from "../../types/powerSystemForm";

interface Cell {
  column: number;
  level: number; // Index: level - 1
}

interface GridCellProps {
  column: number;
  level: number;
  value: string;
  label: string; // For screen readers: "Level 3, level 2" reads the column and row
  problem: string | null;
  onCellChange: (column: number, level: number, value: string) => void;
  onCellFocus: (cell: Cell) => void;
}

// One editable cell. Memoised: typing re-renders only the changed cell.
const GridCell = memo<GridCellProps>(({ column, level, value, label, problem, onCellChange, onCellFocus }) => (
  <td className="resource-table-grid__cell">
    <input
      type="text"
      inputMode="numeric"
      className={`resource-table-grid__input ${problem ? "resource-table-grid__input--invalid" : ""}`}
      aria-label={label}
      aria-invalid={!!problem}
      title={problem ?? undefined}
      data-column={column}
      data-level={level}
      value={value}
      onChange={(event) => onCellChange(column, level, event.target.value)}
      onFocus={() => onCellFocus({ column, level })}
    />
  </td>
));
GridCell.displayName = "GridCell";

interface ResourceTableGridProps {
  tableName: string; // For cell labels
  kind: ResourceTableKind;
  columns: string[]; // Headers, one per cell in a row
  rows: string[][]; // One row per level
  maxTier: number;
  onChange: (rows: string[][]) => void;
}

/**
 * A resource table's rows as a grid: a row per character level, the kind's
 * columns (tiers, or uses and tier, or points). Cells are checked as you
 * type. Keyboard: arrows move between cells (left and right at the edge of
 * the text), Enter moves down, Ctrl+D fills down from the cell.
 */
export const ResourceTableGrid: React.FC<ResourceTableGridProps> = ({
  tableName,
  kind,
  columns,
  rows,
  maxTier,
  onChange,
}) => {
  const tableRef = useRef<HTMLTableElement>(null);
  const [activeCell, setActiveCell] = useState<Cell | null>(null);

  // Cells call back through a ref, so their callbacks never change and the
  // memoised cells don't re-render with every edit
  const latest = useRef({ rows, onChange });
  latest.current = { rows, onChange };

  const handleCellChange = useCallback((column: number, level: number, value: string) => {
    const { rows: current, onChange: change } = latest.current;
    change(current.map((row, index) => (index === level ? row.map((cell, i) => (i === column ? value : cell)) : row)));
  }, []);

  // Copies a cell's value into every level below it in its column
  const fillDown = ({ column, level }: Cell) => {
    const source = rows[level]?.[column] ?? "0";
    onChange(rows.map((row, index) => (index > level ? row.map((cell, i) => (i === column ? source : cell)) : row)));
  };

  const focusCell = (column: number, level: number) => {
    const input = tableRef.current?.querySelector<HTMLInputElement>(`[data-column="${column}"][data-level="${level}"]`);
    input?.focus();
    input?.select();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTableElement>) => {
    const input = event.target as HTMLInputElement;
    if (input.dataset.column === undefined) return;
    const column = Number(input.dataset.column);
    const level = Number(input.dataset.level);
    const atStart = input.selectionStart === 0 && input.selectionEnd === 0;
    const atEnd = input.selectionStart === input.value.length;

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "d") {
      event.preventDefault();
      fillDown({ column, level });
    } else if (event.key === "ArrowDown" || event.key === "Enter") {
      event.preventDefault();
      focusCell(column, Math.min(level + 1, rows.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      focusCell(column, Math.max(level - 1, 0));
    } else if (event.key === "ArrowLeft" && atStart && column > 0) {
      event.preventDefault();
      focusCell(column - 1, level);
    } else if (event.key === "ArrowRight" && atEnd && column < columns.length - 1) {
      event.preventDefault();
      focusCell(column + 1, level);
    }
  };

  const active = activeCell && activeCell.level < rows.length && activeCell.column < columns.length ? activeCell : null;

  return (
    <div className="resource-table-grid">
      {active && (
        <Button type="button" variant="tertiary" size="s" onClick={() => fillDown(active)}>
          Fill down from Level {active.level + 1}
        </Button>
      )}
      <div className="resource-table-grid__scroll">
        <table ref={tableRef} className="resource-table-grid__table text-s" onKeyDown={handleKeyDown}>
          <thead>
            <tr>
              <th scope="col" className="resource-table-grid__level">
                Level
              </th>
              {columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, level) => (
              <tr key={level}>
                <th scope="row" className="resource-table-grid__level">
                  {level + 1}
                </th>
                {row.map((value, column) => (
                  <GridCell
                    key={column}
                    column={column}
                    level={level}
                    value={value}
                    label={`${tableName}, ${columns[column]}, level ${level + 1}`}
                    problem={resourceCellProblem(kind, column, value, maxTier)}
                    onCellChange={handleCellChange}
                    onCellFocus={setActiveCell}
                  />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
