import React from "react";
import { Control, Controller, useWatch } from "react-hook-form";
import { AbilityType, PrimaryAbilityMode } from "@mod20/types";

import { CheckboxGroup } from "../CheckboxGroup";
import FormGroup from "../FormGroup/FormGroup";
import Label from "../Label/Label";
import { RoleFormData } from "../../types/adminTypes";
import { formatPrimaryAbilities } from "../../utils/roleUtils";
import "./PrimaryAbilitiesField.scss";

// Matches the API's limit
const MAX_PRIMARY_ABILITIES = 3;

const MODE_OPTIONS: Array<{ value: PrimaryAbilityMode; label: string }> = [
  { value: "any", label: "Or" },
  { value: "all", label: "And" },
];

interface PrimaryAbilitiesFieldProps {
  control: Control<RoleFormData>;
  // The system's abilities, in order
  abilities: AbilityType[];
  // Which set of abilities: the primary abilities, or the multiclass
  // prerequisites that override them
  name?: "primaryAbilities" | "multiclass.prerequisites";
  label?: string;
}

/**
 * Picks a role's 1 to 3 primary abilities (or multiclass prerequisites) and
 * whether they combine with "or" (Strength or Dexterity) or "and" (Dexterity
 * and Wisdom)
 */
export const PrimaryAbilitiesField: React.FC<PrimaryAbilitiesFieldProps> = ({
  control,
  abilities,
  name = "primaryAbilities",
  label = "Primary Abilities",
}) => {
  const [selectedIds = [], mode = "any"] = useWatch({
    control,
    name: [`${name}.abilities`, `${name}.mode`] as const,
  });
  const idPrefix = name.replace(".", "-");
  // Selected abilities in the order they were picked
  const preview = formatPrimaryAbilities({
    primaryAbilities: {
      mode,
      abilities: selectedIds.flatMap((id) =>
        abilities.filter((ability) => ability.id === id),
      ),
    },
  });

  return (
    <FormGroup className="primary-abilities-field">
      <Label description={`Pick 1 to ${MAX_PRIMARY_ABILITIES}. A character needs one of them (or) or all of them (and).`}>
        {label}
      </Label>

      <Controller
        control={control}
        name={`${name}.abilities`}
        rules={{
          validate: (ids) =>
            (ids.length >= 1 && ids.length <= MAX_PRIMARY_ABILITIES) ||
            `Pick 1 to ${MAX_PRIMARY_ABILITIES} abilities`,
        }}
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <>
            <CheckboxGroup
              id={idPrefix}
              options={abilities.map((ability) => ({ value: ability.id, label: ability.name }))}
              value={value}
              onChange={onChange}
              max={MAX_PRIMARY_ABILITIES}
            />
            {error && (
              <span className="primary-abilities-field__error">{error.message}</span>
            )}
          </>
        )}
      />

      <Controller
        control={control}
        name={`${name}.mode`}
        render={({ field: { value, onChange } }) => (
          <div
            className="primary-abilities-field__mode"
            role="radiogroup"
            aria-label={`Combine ${label.toLowerCase()} with`}
          >
            {MODE_OPTIONS.map((option) => (
              <label
                key={option.value}
                className={`primary-abilities-field__mode-option ${
                  value === option.value ? "primary-abilities-field__mode-option--selected" : ""
                }`}
              >
                <input
                  type="radio"
                  className="primary-abilities-field__mode-input"
                  name={`${idPrefix}-mode`}
                  value={option.value}
                  checked={value === option.value}
                  onChange={() => onChange(option.value)}
                />
                {option.label}
              </label>
            ))}
          </div>
        )}
      />

      {preview && (
        <p className="primary-abilities-field__preview">Reads: {preview}</p>
      )}
    </FormGroup>
  );
};
