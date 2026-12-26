import React, { useState } from "react";
import { ResourceTableKind } from "@mod20/types";

import { Button } from "@mds/ui";
import Input from "../Input/Input";
import Label from "../Label/Label";
import Select from "../Select/Select";
import {
  fitTableForm,
  ITEM_NAME_MAX_LENGTH,
  LABEL_MAX_LENGTH,
  MAX_RESOURCE_TABLES,
  MULTICLASS_OPTIONS,
  newResourceTable,
  RESOURCE_TABLE_KIND_OPTIONS,
  resourceCellProblem,
  ResourceTableFormData,
  tableColumns,
  tableRowsToForm,
} from "../../types/powerSystemForm";
import { fiveETableFor } from "../../utils/powerSystemDefaults";
import { useRecharges } from "../../hooks/useRecharges";
import { ResourceTableGrid } from "./ResourceTableGrid";
import "./ResourceTablesField.scss";

interface ResourceTablesFieldProps {
  value: ResourceTableFormData[];
  onChange: (tables: ResourceTableFormData[]) => void;
  maxLevel: number; // The game system's: one row per level
  maxTier: number; // The power system's: slots columns and pool costs
  tierLabel: string; // What the power system calls a tier ("Level")
  error?: string; // The form's validation message
}

/**
 * Edits a power system's resource tables. Each table has a name, a kind
 * (slots by tier, uses at one tier, a point pool or a capacity), a
 * recharge, a unit (pool and capacity), how it counts toward multiclassing,
 * and a grid of values per level whose columns follow the kind. Changing a
 * table's kind starts its grid over. Tables named like a 5e table can be
 * reset to it. A controlled field, for use with react-hook-form's Controller.
 */
export const ResourceTablesField: React.FC<ResourceTablesFieldProps> = ({
  value,
  onChange,
  maxLevel,
  maxTier,
  tierLabel,
  error,
}) => {
  const [newTable, setNewTable] = useState<{ name: string; kind: ResourceTableKind }>({ name: "", kind: "slots" });
  const recharges = useRecharges();

  const update = (index: number, changes: Partial<ResourceTableFormData>) =>
    onChange(value.map((table, i) => (i === index ? { ...table, ...changes } : table)));

  const addTable = () => {
    if (!newTable.name.trim()) return;
    onChange([...value, newResourceTable(newTable.name.trim(), newTable.kind, maxLevel, maxTier)]);
    setNewTable({ name: "", kind: newTable.kind });
  };

  // The 5e values (levels 1 to 20), fitted to the game system and power system
  const resetTo5e = (index: number) => {
    const table = value[index];
    const fiveE = fiveETableFor(table.name, table.kind);
    if (!fiveE) return;
    const multiclass = MULTICLASS_OPTIONS.find(
      (option) => fiveE.multiclass && option.value === `${fiveE.multiclass.fraction}:${fiveE.multiclass.rounding}`,
    );
    onChange(
      value.map((entry, i) =>
        i === index
          ? fitTableForm(
              { ...entry, rows: tableRowsToForm(fiveE), multiclass: multiclass?.value ?? "" },
              maxLevel,
              maxTier,
            )
          : entry,
      ),
    );
  };

  return (
    <div className="resource-tables-field">
      <Label description="What casters can spend, by character level. Arrow keys and Enter move between cells; Ctrl+D fills down.">
        Resource Tables
      </Label>

      {value.map((table, index) => {
        const isUnit = table.kind === "pool" || table.kind === "capacity";
        const columns = tableColumns(table.kind, maxTier, tierLabel, table.unit);
        const id = `resource-table-${table.key}`;
        return (
          <section key={table.key} className="resource-tables-field__table" aria-label={table.name || `Table ${index + 1}`}>
            <div className="resource-tables-field__settings">
              <Input
                id={`${id}-name`}
                type="text"
                label="Name"
                maxLength={ITEM_NAME_MAX_LENGTH}
                value={table.name}
                onChange={(event) => update(index, { name: event.target.value })}
              />
              <Select
                id={`${id}-kind`}
                label="Kind"
                options={RESOURCE_TABLE_KIND_OPTIONS}
                value={table.kind}
                // A new kind has other columns, so the grid starts over
                onChange={(event) =>
                  update(index, {
                    ...newResourceTable(table.name, event.target.value as ResourceTableKind, maxLevel, maxTier),
                    key: table.key,
                    id: table.id,
                    recharge: table.recharge,
                    multiclass: table.multiclass,
                  })
                }
              />
              <Select
                id={`${id}-recharge`}
                label="Recharge"
                placeholder="Choose a recharge"
                options={recharges.map((item) => ({ value: item.id, label: item.name }))}
                value={table.recharge}
                onChange={(event) => update(index, { recharge: event.target.value })}
              />
              {isUnit && (
                <Input
                  id={`${id}-unit`}
                  type="text"
                  label="Unit"
                  placeholder={table.kind === "pool" ? "Spell Points" : "RAM"}
                  maxLength={LABEL_MAX_LENGTH}
                  value={table.unit}
                  onChange={(event) => update(index, { unit: event.target.value })}
                />
              )}
              <Select
                id={`${id}-multiclass`}
                label="Multiclassing"
                options={MULTICLASS_OPTIONS}
                value={table.multiclass}
                onChange={(event) => update(index, { multiclass: event.target.value })}
              />
            </div>

            {table.kind === "pool" && (
              <div className="resource-tables-field__costs">
                <Label description={`What a ${tierLabel.toLowerCase()} costs, in ${table.unit || "points"}.`}>
                  Cost by {tierLabel}
                </Label>
                <div className="resource-tables-field__cost-row">
                  {table.tierCosts.map((cost, tier) => {
                    const problem = resourceCellProblem("pool", 0, cost, maxTier);
                    return (
                      <label key={tier} className="resource-tables-field__cost text-s">
                        {tier + 1}
                        <input
                          type="text"
                          inputMode="numeric"
                          className={`resource-table-grid__input ${problem ? "resource-table-grid__input--invalid" : ""}`}
                          aria-invalid={!!problem}
                          title={problem ?? undefined}
                          value={cost}
                          onChange={(event) =>
                            update(index, {
                              tierCosts: table.tierCosts.map((entry, i) => (i === tier ? event.target.value : entry)),
                            })
                          }
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <ResourceTableGrid
              tableName={table.name || `Table ${index + 1}`}
              kind={table.kind}
              columns={columns}
              rows={table.rows}
              maxTier={maxTier}
              onChange={(rows) => update(index, { rows })}
            />

            <div className="resource-tables-field__actions">
              {fiveETableFor(table.name, table.kind) && (
                <Button type="button" variant="secondary" size="s" onClick={() => resetTo5e(index)}>
                  Reset to 5e
                </Button>
              )}
              <Button
                type="button"
                variant="danger"
                size="s"
                onClick={() => onChange(value.filter((_, i) => i !== index))}
              >
                Remove Table
              </Button>
            </div>
          </section>
        );
      })}

      <div className="resource-tables-field__add">
        <Input
          type="text"
          label="New Table"
          placeholder="For example: Spell Points"
          maxLength={ITEM_NAME_MAX_LENGTH}
          value={newTable.name}
          onChange={(event) => setNewTable({ ...newTable, name: event.target.value })}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addTable();
            }
          }}
        />
        <Select
          id="resource-table-new-kind"
          label="Kind"
          options={RESOURCE_TABLE_KIND_OPTIONS}
          value={newTable.kind}
          onChange={(event) => setNewTable({ ...newTable, kind: event.target.value as ResourceTableKind })}
        />
        <Button
          type="button"
          variant="secondary"
          size="s"
          onClick={addTable}
          disabled={!newTable.name.trim() || value.length >= MAX_RESOURCE_TABLES}
        >
          + Add Table
        </Button>
      </div>
      {error && <span className="resource-tables-field__error">{error}</span>}
    </div>
  );
};
