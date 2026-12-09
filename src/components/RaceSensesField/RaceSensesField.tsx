import React from "react";
import { Control, UseFormRegister, useFieldArray, useFormState, useWatch } from "react-hook-form";
import { SystemListItemType } from "@mod20/types";

import Button from "../Button/Button";
import Input from "../Input/Input";
import Label from "../Label/Label";
import Select from "../Select/Select";
import { useRaceLabel } from "../../hooks/useRaceLabel";
import { EMPTY_RACE_SENSE, RaceFormData } from "../../types/adminTypes";
import "./RaceSensesField.scss";

interface RaceSensesFieldProps {
  control: Control<RaceFormData>;
  register: UseFormRegister<RaceFormData>;
  senseTypes: SystemListItemType[]; // The system's sense-types list
}

/**
 * Edits a race's senses: each row picks a sense from the system's list (each
 * at most once) and gives this race's range and an optional note.
 */
export const RaceSensesField: React.FC<RaceSensesFieldProps> = ({
  control,
  register,
  senseTypes,
}) => {
  const { fields, append, remove } = useFieldArray({ control, name: "senses" });
  const raceLabel = useRaceLabel();
  const senses = useWatch({ control, name: "senses" }) ?? [];
  const { errors } = useFormState({ control, name: "senses" });

  const usedSenseIds = senses.map((entry) => entry.sense).filter(Boolean);
  const canAddMore = usedSenseIds.length < senseTypes.length;

  return (
    <div className="race-senses-field">
      <Label
        description={`Senses come from the system's Sense Types list, where their rules are written once. Give each one this ${raceLabel({ lowercase: true })}'s range.`}
      >
        Senses
      </Label>

      {fields.map((field, index) => {
        const rowErrors = errors.senses?.[index];
        const options = senseTypes
          .filter(
            (item) =>
              item.id === senses[index]?.sense || !usedSenseIds.includes(item.id),
          )
          .map((item) => ({ value: item.id, label: item.name }));

        return (
          <div key={field.id} className="race-senses-field__row">
            <div className="race-senses-field__inputs">
              <Select
                label="Sense"
                placeholder="Select a sense..."
                options={options}
                {...register(`senses.${index}.sense`, {
                  required: "Pick a sense",
                })}
              />
              <Input
                type="number"
                label="Range (ft)"
                min={1}
                {...register(`senses.${index}.range`, {
                  valueAsNumber: true,
                  validate: (range) =>
                    (Number.isInteger(range) && range >= 1) ||
                    "Range must be a whole number of feet",
                })}
              />
              <Input
                type="text"
                label="Note (Optional)"
                placeholder="For example: only in dim light"
                maxLength={200}
                {...register(`senses.${index}.note`)}
              />
            </div>
            {[rowErrors?.sense, rowErrors?.range].map(
              (error) =>
                error?.message && (
                  <span key={error.message} className="race-senses-field__error">
                    {error.message}
                  </span>
                ),
            )}
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => remove(index)}
            >
              Remove
            </Button>
          </div>
        );
      })}

      {senseTypes.length === 0 ? (
        <p className="race-senses-field__hint">
          This system has no sense types yet. Add them under Lists → Sense Types.
        </p>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => append(EMPTY_RACE_SENSE)}
          disabled={!canAddMore}
        >
          + Add Sense
        </Button>
      )}
    </div>
  );
};
