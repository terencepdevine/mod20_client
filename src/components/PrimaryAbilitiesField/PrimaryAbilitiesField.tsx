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
}

/**
 * Picks a role's 1 to 3 primary abilities and whether they combine with
 * "or" (Strength or Dexterity) or "and" (Dexterity and Wisdom)
 */
export const PrimaryAbilitiesField: React.FC<PrimaryAbilitiesFieldProps> = ({
  control,
  abilities,
}) => {
  const [selectedIds = [], mode = "any"] = useWatch({
    control,
    name: ["primaryAbilities.abilities", "primaryAbilities.mode"],
  });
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
        Primary Abilities
      </Label>

      <Controller
        control={control}
        name="primaryAbilities.abilities"
        rules={{
          validate: (ids) =>
            (ids.length >= 1 && ids.length <= MAX_PRIMARY_ABILITIES) ||
            `Pick 1 to ${MAX_PRIMARY_ABILITIES} primary abilities`,
        }}
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <>
            <CheckboxGroup
              id="primary-ability"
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
        name="primaryAbilities.mode"
        render={({ field: { value, onChange } }) => (
          <div
            className="primary-abilities-field__mode"
            role="radiogroup"
            aria-label="Combine primary abilities with"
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
                  name="primary-abilities-mode"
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
