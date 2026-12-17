import React from "react";
import { AbilityType, RoleColumn, ScalingAmountKind } from "@mod20/types";

import Input from "../Input/Input";
import Select from "../Select/Select";
import type { ScalingAmountFormData } from "../../types/adminTypes";
import { SCALING_AMOUNT_TYPE_OPTIONS } from "../../utils/scalingAmount";
import "./ScalingAmountField.scss";

interface ScalingAmountFieldProps {
  id: string; // Unique prefix for input ids
  label: string; // e.g. "Uses"
  value: ScalingAmountFormData;
  onChange: (amount: ScalingAmountFormData) => void;
  abilities: AbilityType[]; // The system's abilities (ability modifier amounts)
  columns: RoleColumn[]; // The owning role's columns (column amounts)
}

/**
 * Edits a ScalingAmount: a type select, then the fields of that type (a
 * number, an ability and minimum, a column, or a level multiplier).
 */
export const ScalingAmountField: React.FC<ScalingAmountFieldProps> = ({
  id,
  label,
  value,
  onChange,
  abilities,
  columns,
}) => {
  const update = (changes: Partial<ScalingAmountFormData>) =>
    onChange({ ...value, ...changes });

  // A role with no columns can't count one
  const typeOptions = SCALING_AMOUNT_TYPE_OPTIONS.filter(
    (option) => option.value !== "column" || columns.length > 0 || value.type === "column",
  );

  return (
    <div className="scaling-amount-field">
      <Select
        id={`${id}-type`}
        label={label}
        options={typeOptions}
        value={value.type}
        onChange={(event) => update({ type: event.target.value as ScalingAmountKind })}
      />
      {value.type === "fixed" && (
        <Input
          id={`${id}-value`}
          type="number"
          label="Number"
          min={1}
          step={1}
          value={value.value}
          onChange={(event) => update({ value: event.target.value })}
        />
      )}
      {value.type === "abilityModifier" && (
        <>
          <Select
            id={`${id}-ability`}
            label="Ability"
            placeholder="Choose an ability"
            options={abilities.map((ability) => ({ value: ability.id, label: ability.name }))}
            value={value.ability}
            onChange={(event) => update({ ability: event.target.value })}
          />
          <Input
            id={`${id}-minimum`}
            type="number"
            label="Minimum (Optional)"
            min={1}
            step={1}
            value={value.minimum}
            onChange={(event) => update({ minimum: event.target.value })}
          />
        </>
      )}
      {value.type === "column" && (
        <Select
          id={`${id}-column`}
          label="Column"
          placeholder="Choose a column"
          options={columns.map((column) => ({ value: column.id, label: column.name }))}
          value={value.column}
          onChange={(event) => update({ column: event.target.value })}
        />
      )}
      {value.type === "level" && (
        <Input
          id={`${id}-multiplier`}
          type="number"
          label="Times level"
          min={1}
          step={1}
          value={value.multiplier}
          onChange={(event) => update({ multiplier: event.target.value })}
        />
      )}
    </div>
  );
};
