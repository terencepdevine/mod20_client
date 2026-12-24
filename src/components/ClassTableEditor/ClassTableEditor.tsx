import React, { memo, useCallback, useMemo, useRef, useState } from "react";
import { FeatureType, RoleColumnFormat } from "@mod20/types";

import { Button } from "@mds/ui";
import Input from "../Input/Input";
import Label from "../Label/Label";
import Select from "../Select/Select";
import type { RoleColumnFormData } from "../../types/adminTypes";
import type { CastingTableView } from "../../utils/castingTables";
import { newDraftKey } from "../../utils/draftKey";
import {
  cellProblem,
  columnNameProblem,
  fitValues,
  MAX_ROLE_COLUMNS,
  ROLE_COLUMN_FORMAT_OPTIONS,
  ROLE_COLUMN_FORMATS,
  ROLE_COLUMN_NAME_MAX_LENGTH,
} from "../../utils/roleColumns";
import "./ClassTableEditor.scss";

interface ClassTableEditorProps {
  value: RoleColumnFormData[];
  onChange: (columns: RoleColumnFormData[]) => void;
  maxLevel: number; // One row per level
  proficiencyBonus: number[]; // The system's, by level (index = level - 1)
  distanceUnit: string; // The system's distance abbreviation, for distance cells ("ft")
  features: FeatureType[]; // The role's features (names shown by level)
  // The role's casting resource tables, shown read-only after the columns
  castingTables?: CastingTableView[];
  error?: string; // The form's validation message
}

interface Cell {
  column: number;
  level: number; // Index: level - 1
}

interface ColumnCellProps {
  column: number;
  level: number;
  value: string;
  format: RoleColumnFormat;
  distanceUnit: string;
  columnName: string;
  onCellChange: (column: number, level: number, value: string) => void;
  onCellFocus: (cell: Cell) => void;
}

// One editable cell. Memoised: typing re-renders only the changed cell.
const ColumnCell = memo<ColumnCellProps>(
  ({ column, level, value, format, distanceUnit, columnName, onCellChange, onCellFocus }) => {
    const problem = cellProblem(format, value, distanceUnit);
    return (
      <td className="class-table-editor__cell">
        <input
          type="text"
          className={`class-table-editor__input ${problem ? "class-table-editor__input--invalid" : ""}`}
          aria-label={`${columnName || `Column ${column + 1}`}, level ${level + 1}`}
          aria-invalid={!!problem}
          title={problem ?? undefined}
          placeholder="-"
          data-column={column}
          data-level={level}
          value={value}
          onChange={(event) => onCellChange(column, level, event.target.value)}
          onFocus={() => onCellFocus({ column, level })}
        />
      </td>
    );
  },
);
ColumnCell.displayName = "ColumnCell";

/**
 * Edits a role's class table columns (Rages, Sneak Attack, ...) as a grid:
 * a row per level, a column per role column, beside the read-only Level,
 * Proficiency Bonus and Features columns. Columns can be added, renamed,
 * reformatted, reordered and deleted; cells are checked against the column's
 * format as you type. Keyboard: arrows move between cells (left and right at
 * the edge of the text), Enter moves down, Ctrl+D fills down from the cell.
 * Casting resource tables (Spell Slots, ...) show read-only after the
 * columns; they are edited on the power system. A controlled field, for use
 * with react-hook-form's Controller; it saves with the role form.
 */
export const ClassTableEditor: React.FC<ClassTableEditorProps> = ({
  value,
  onChange,
  maxLevel,
  proficiencyBonus,
  distanceUnit,
  features,
  castingTables = [],
  error,
}) => {
  const tableRef = useRef<HTMLTableElement>(null);
  const [activeCell, setActiveCell] = useState<Cell | null>(null);
  const [newColumn, setNewColumn] = useState<{ name: string; format: RoleColumnFormat }>({
    name: "",
    format: "number",
  });
  const [newColumnProblem, setNewColumnProblem] = useState<string | null>(null);

  // Cells call back through refs, so their callbacks never change and the
  // memoised cells don't re-render with every edit
  const latest = useRef({ value, onChange, maxLevel });
  latest.current = { value, onChange, maxLevel };

  // Values are kept at one per level (as the API stores them)
  const handleCellChange = useCallback((column: number, level: number, cellValue: string) => {
    const { value: columns, onChange: change, maxLevel: levels } = latest.current;
    change(
      columns.map((entry, index) =>
        index === column
          ? {
              ...entry,
              values: fitValues(entry.values, levels).map((v, i) => (i === level ? cellValue : v)),
            }
          : entry,
      ),
    );
  }, []);

  const updateColumn = (index: number, changes: Partial<RoleColumnFormData>) =>
    onChange(value.map((column, i) => (i === index ? { ...column, ...changes } : column)));

  const moveColumn = (index: number, offset: number) => {
    const target = index + offset;
    if (target < 0 || target >= value.length) return;
    const columns = [...value];
    [columns[index], columns[target]] = [columns[target], columns[index]];
    onChange(columns);
    setActiveCell(null);
  };

  const removeColumn = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
    setActiveCell(null);
  };

  const addColumn = () => {
    const names = [...value.map((column) => column.name), newColumn.name];
    const problem = columnNameProblem(names, names.length - 1);
    setNewColumnProblem(problem);
    if (problem) return;
    onChange([
      ...value,
      {
        key: newDraftKey(),
        name: newColumn.name.trim(),
        format: newColumn.format,
        values: Array(maxLevel).fill(""),
      },
    ]);
    setNewColumn({ name: "", format: newColumn.format });
  };

  // Copies a cell's value into every level below it in its column
  const fillDown = ({ column, level }: Cell) => {
    const source = value[column]?.values[level] ?? "";
    updateColumn(column, {
      values: fitValues(value[column].values, maxLevel).map((cellValue, i) =>
        i > level ? source : cellValue,
      ),
    });
  };

  const focusCell = (column: number, level: number) => {
    const input = tableRef.current?.querySelector<HTMLInputElement>(
      `[data-column="${column}"][data-level="${level}"]`,
    );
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
      focusCell(column, Math.min(level + 1, maxLevel - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      focusCell(column, Math.max(level - 1, 0));
    } else if (event.key === "ArrowLeft" && atStart && column > 0) {
      event.preventDefault();
      focusCell(column - 1, level);
    } else if (event.key === "ArrowRight" && atEnd && column < value.length - 1) {
      event.preventDefault();
      focusCell(column + 1, level);
    }
  };

  // Feature names shown in the table, by level
  const featuresByLevel = useMemo(() => {
    const byLevel = new Map<number, string[]>();
    [...features]
      .filter((feature) => feature.showInTable && feature.level)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .forEach((feature) =>
        byLevel.set(feature.level!, [...(byLevel.get(feature.level!) ?? []), feature.name]),
      );
    return byLevel;
  }, [features]);

  const names = value.map((column) => column.name);
  const levels = Array.from({ length: maxLevel }, (_, index) => index);
  const active = activeCell && value[activeCell.column] ? activeCell : null;

  return (
    <div className="class-table-editor">
      <Label description="Columns of the class table, such as Rages or Sneak Attack. Leave a cell empty for no value at that level (shown as a dash). Arrow keys and Enter move between cells; Ctrl+D fills down.">
        Class Table
      </Label>

      <div className="class-table-editor__toolbar">
        <Input
          type="text"
          label="New Column"
          placeholder="For example: Rages"
          maxLength={ROLE_COLUMN_NAME_MAX_LENGTH}
          value={newColumn.name}
          onChange={(event) => setNewColumn({ ...newColumn, name: event.target.value })}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addColumn();
            }
          }}
        />
        <Select
          id="class-table-new-format"
          label="Format"
          options={ROLE_COLUMN_FORMAT_OPTIONS}
          value={newColumn.format}
          onChange={(event) =>
            setNewColumn({ ...newColumn, format: event.target.value as RoleColumnFormat })
          }
        />
        <Button
          type="button"
          variant="secondary"
          size="s"
          onClick={addColumn}
          disabled={value.length >= MAX_ROLE_COLUMNS}
        >
          + Add Column
        </Button>
        {active && (
          <Button type="button" variant="tertiary" size="s" onClick={() => fillDown(active)}>
            Fill down from Level {active.level + 1}
          </Button>
        )}
      </div>
      {newColumnProblem && <span className="class-table-editor__error">{newColumnProblem}</span>}

      <div className="class-table-editor__scroll">
        <table ref={tableRef} className="class-table-editor__table text-s" onKeyDown={handleKeyDown}>
          <thead>
            <tr>
              <th className="class-table-editor__level" scope="col">Level</th>
              <th scope="col">Proficiency Bonus</th>
              <th scope="col">Features</th>
              {value.map((column, index) => {
                const nameProblem = columnNameProblem(names, index);
                return (
                  <th key={column.key} scope="col" className="class-table-editor__column-header">
                    <input
                      type="text"
                      className={`class-table-editor__input ${nameProblem ? "class-table-editor__input--invalid" : ""}`}
                      aria-label={`Column ${index + 1} name`}
                      aria-invalid={!!nameProblem}
                      title={nameProblem ?? undefined}
                      maxLength={ROLE_COLUMN_NAME_MAX_LENGTH}
                      value={column.name}
                      onChange={(event) => updateColumn(index, { name: event.target.value })}
                    />
                    <select
                      className="class-table-editor__select"
                      aria-label={`${column.name || `Column ${index + 1}`} format`}
                      title={`Cells hold ${ROLE_COLUMN_FORMATS[column.format].hint(distanceUnit)}`}
                      value={column.format}
                      onChange={(event) =>
                        updateColumn(index, { format: event.target.value as RoleColumnFormat })
                      }
                    >
                      {ROLE_COLUMN_FORMAT_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <div className="class-table-editor__column-actions">
                      <button
                        type="button"
                        className="class-table-editor__action"
                        aria-label={`Move ${column.name || `column ${index + 1}`} left`}
                        disabled={index === 0}
                        onClick={() => moveColumn(index, -1)}
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        className="class-table-editor__action"
                        aria-label={`Move ${column.name || `column ${index + 1}`} right`}
                        disabled={index === value.length - 1}
                        onClick={() => moveColumn(index, 1)}
                      >
                        →
                      </button>
                      <button
                        type="button"
                        className="class-table-editor__action class-table-editor__action--danger"
                        aria-label={`Delete ${column.name || `column ${index + 1}`}`}
                        onClick={() => removeColumn(index)}
                      >
                        Delete
                      </button>
                    </div>
                  </th>
                );
              })}
              {castingTables.flatMap((table) =>
                table.columns.map((column, index) => (
                  <th key={`${table.key}-${index}`} scope="col" className="class-table-editor__read-only">
                    <span className="class-table-editor__casting-title">{table.title}</span>
                    {column}
                  </th>
                )),
              )}
            </tr>
          </thead>
          <tbody>
            {levels.map((level) => (
              <tr key={level}>
                <th scope="row" className="class-table-editor__level">
                  {level + 1}
                </th>
                <td className="class-table-editor__read-only">
                  {proficiencyBonus[level] !== undefined ? `+${proficiencyBonus[level]}` : "-"}
                </td>
                <td className="class-table-editor__read-only class-table-editor__features">
                  {featuresByLevel.get(level + 1)?.join(", ") ?? "-"}
                </td>
                {value.map((column, index) => (
                  <ColumnCell
                    key={column.key}
                    column={index}
                    level={level}
                    value={column.values[level] ?? ""}
                    format={column.format}
                    distanceUnit={distanceUnit}
                    columnName={column.name}
                    onCellChange={handleCellChange}
                    onCellFocus={setActiveCell}
                  />
                ))}
                {castingTables.flatMap((table) =>
                  (table.rows[level] ?? []).map((cell, index) => (
                    <td key={`${table.key}-${index}`} className="class-table-editor__read-only">
                      {cell}
                    </td>
                  )),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {error && <span className="class-table-editor__error">{error}</span>}
    </div>
  );
};
