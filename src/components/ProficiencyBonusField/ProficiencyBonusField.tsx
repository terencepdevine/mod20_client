import React from "react";
import { FieldErrors, UseFormRegister, UseFormSetValue } from "react-hook-form";
import { Button } from "@mds/ui";

import FormGroup from "../FormGroup/FormGroup";
import Label from "../Label/Label";
import { SystemFormData } from "../../types/adminTypes";
import {
  default5eProficiencyBonus,
  PROFICIENCY_BONUS_MAX,
  PROFICIENCY_BONUS_MIN,
} from "../../utils/proficiencyBonus";
import "./ProficiencyBonusField.scss";

interface ProficiencyBonusFieldProps {
  maxLevel: number;
  register: UseFormRegister<SystemFormData>;
  setValue: UseFormSetValue<SystemFormData>;
  errors: FieldErrors<SystemFormData>;
}

const validateBonus = (value: number): true | string =>
  (Number.isInteger(value) &&
    value >= PROFICIENCY_BONUS_MIN &&
    value <= PROFICIENCY_BONUS_MAX) ||
  `Each bonus must be a whole number from ${PROFICIENCY_BONUS_MIN} to ${PROFICIENCY_BONUS_MAX}`;

/**
 * Edits a system's proficiency bonus: one number per level, from 1 to the
 * system's max level, in a compact grid
 */
export const ProficiencyBonusField: React.FC<ProficiencyBonusFieldProps> = ({
  maxLevel,
  register,
  setValue,
  errors,
}) => {
  const levels = Array.from({ length: maxLevel }, (_, index) => index);
  const levelErrors = errors.gameplay?.proficiencyBonus;
  const message = Array.isArray(levelErrors)
    ? levelErrors.find((error) => error?.message)?.message
    : undefined;

  const resetTo5e = () =>
    setValue("gameplay.proficiencyBonus", default5eProficiencyBonus(maxLevel), {
      shouldDirty: true,
      shouldValidate: true,
    });

  return (
    <FormGroup className="proficiency-bonus-field">
      <div className="proficiency-bonus-field__header">
        <Label description="The bonus a character adds to rolls they're proficient in, by level.">
          Proficiency Bonus
        </Label>
        <Button type="button" variant="secondary" size="s" onClick={resetTo5e}>
          Reset to 5e
        </Button>
      </div>

      <div className="proficiency-bonus-field__grid">
        {levels.map((index) => {
          const id = `proficiency-bonus-${index + 1}`;
          return (
            <div key={index} className="proficiency-bonus-field__level">
              <label htmlFor={id} className="proficiency-bonus-field__level-label">
                {index + 1}
              </label>
              <input
                id={id}
                type="number"
                min={PROFICIENCY_BONUS_MIN}
                max={PROFICIENCY_BONUS_MAX}
                step={1}
                aria-label={`Proficiency bonus at level ${index + 1}`}
                className={`proficiency-bonus-field__input ${
                  Array.isArray(levelErrors) && levelErrors[index]
                    ? "proficiency-bonus-field__input--error"
                    : ""
                }`}
                {...register(`gameplay.proficiencyBonus.${index}`, {
                  valueAsNumber: true,
                  validate: validateBonus,
                })}
              />
            </div>
          );
        })}
      </div>

      {message && <span className="proficiency-bonus-field__error">{message}</span>}
    </FormGroup>
  );
};
