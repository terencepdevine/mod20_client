import React from "react";
import { AbilityType, RoleColumn, ScalingAmountKind, ScalingAmountRounding } from "@mod20/types";

import Checkbox from "../Checkbox/Checkbox";
import Input from "../Input/Input";
import Select from "../Select/Select";
import {
  EMPTY_SCALING_AMOUNT_PART,
  type ScalingAmountFormData,
  type ScalingAmountPartFormData,
} from "../../types/adminTypes";
import { NUMERIC_COLUMN_FORMATS, SCALING_AMOUNT_TYPE_OPTIONS } from "../../utils/scalingAmount";
import "./ScalingAmountField.scss";

interface ScalingAmountFieldProps {
  id: string; // Unique prefix for input ids
  label: string; // e.g. "Uses"
  value: ScalingAmountFormData;
  onChange: (amount: ScalingAmountFormData) => void;
  abilities: AbilityType[]; // The system's abilities (ability modifier amounts)
  columns: RoleColumn[]; // The owning role's columns (column amounts)
}

const ROUNDING_OPTIONS: Array<{ value: ScalingAmountRounding; label: string }> = [
  { value: "down", label: "Rounded down" },
  { value: "up", label: "Rounded up" },
];

interface PartFieldsProps extends Omit<ScalingAmountFieldProps, "value" | "onChange"> {
  value: ScalingAmountPartFormData;
  onChange: (part: ScalingAmountPartFormData) => void;
}

// One part: a type select, then the fields of that type (a number, an
// ability and minimum, a column, or a level multiplier, divisor and rounding)
const PartFields: React.FC<PartFieldsProps> = ({ id, label, value, onChange, abilities, columns }) => {
  const update = (changes: Partial<ScalingAmountPartFormData>) => onChange({ ...value, ...changes });
  // Only columns that hold numbers can be counted (keeping one already picked)
  const countable = columns.filter((column) => NUMERIC_COLUMN_FORMATS.includes(column.format) || column.id === value.column);
  // A role with no such columns can't count one
  const typeOptions = SCALING_AMOUNT_TYPE_OPTIONS.filter(
    (option) => option.value !== "column" || countable.length > 0 || value.type === "column",
  );
  const divided = Number(value.divisor) > 1;

  return (
    <div className="scaling-amount-field__part">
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
            description="The lowest the amount can be: 1 when left empty, 0 to allow none"
            min={0}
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
          options={countable.map((column) => ({ value: column.id, label: column.name }))}
          value={value.column}
          onChange={(event) => update({ column: event.target.value })}
        />
      )}
      {value.type === "level" && (
        <>
          <Input
            id={`${id}-multiplier`}
            type="number"
            label="Times level"
            min={1}
            step={1}
            value={value.multiplier}
            onChange={(event) => update({ multiplier: event.target.value })}
          />
          <Input
            id={`${id}-divisor`}
            type="number"
            label="Divided by (Optional)"
            min={1}
            step={1}
            value={value.divisor}
            onChange={(event) => update({ divisor: event.target.value })}
          />
          {divided && (
            <Select
              id={`${id}-rounding`}
              label="Rounding"
              options={ROUNDING_OPTIONS}
              value={value.rounding}
              onChange={(event) => update({ rounding: event.target.value as ScalingAmountRounding })}
            />
          )}
        </>
      )}
    </div>
  );
};

/**
 * Edits a ScalingAmount: one part ("Half your level, rounded up"), and
 * optionally a second one added to it ("plus your Intelligence modifier").
 */
export const ScalingAmountField: React.FC<ScalingAmountFieldProps> = ({ id, label, value, onChange, abilities, columns }) => {
  const { hasPlus, plus, ...part } = value;
  return (
    <div className="scaling-amount-field">
      <PartFields
        id={id}
        label={label}
        value={part}
        onChange={(changes) => onChange({ ...value, ...changes })}
        abilities={abilities}
        columns={columns}
      />
      <Checkbox
        id={`${id}-has-plus`}
        label="Plus another amount"
        checked={hasPlus}
        onChange={(event) => onChange({ ...value, hasPlus: event.target.checked, plus: plus ?? EMPTY_SCALING_AMOUNT_PART })}
      />
      {hasPlus && (
        <PartFields
          id={`${id}-plus`}
          label="Plus"
          value={plus}
          onChange={(changes) => onChange({ ...value, plus: changes })}
          abilities={abilities}
          columns={columns}
        />
      )}
    </div>
  );
};
