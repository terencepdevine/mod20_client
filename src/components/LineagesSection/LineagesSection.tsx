import React from "react";
import {
  Control,
  UseFormRegister,
  useFieldArray,
  useFormState,
  useWatch,
} from "react-hook-form";

import Button from "../Button/Button";
import Input from "../Input/Input";
import Label from "../Label/Label";
import Textarea from "../Textarea/Textarea";
import TextEditor from "../TextEditor/TextEditor";
import { useRaceLabel } from "../../hooks/useRaceLabel";
import {
  EMPTY_LINEAGE,
  EMPTY_LINEAGE_OPTION,
  RaceFormData,
} from "../../types/adminTypes";
import "./LineagesSection.scss";

// The API's limits
const MAX_LINEAGES = 5;
const MAX_OPTIONS = 12;

interface FormProps {
  control: Control<RaceFormData>;
  register: UseFormRegister<RaceFormData>;
}

// Shows the first message among errors, if any
const FieldErrors: React.FC<{ messages: Array<string | undefined> }> = ({ messages }) => {
  const message = messages.find(Boolean);
  return message ? <span className="lineages-section__error">{message}</span> : null;
};

interface OptionLevelsProps extends FormProps {
  lineageIndex: number;
  optionIndex: number;
  maxLevel: number;
}

// The levels of one option: what it grants at each character level
const OptionLevels: React.FC<OptionLevelsProps> = ({
  control,
  register,
  lineageIndex,
  optionIndex,
  maxLevel,
}) => {
  const name = `lineages.${lineageIndex}.options.${optionIndex}.levels` as const;
  const { fields, append, remove } = useFieldArray({ control, name });
  const levels = useWatch({ control, name }) ?? [];
  const { errors } = useFormState({ control, name });
  const levelErrors = errors.lineages?.[lineageIndex]?.options?.[optionIndex]?.levels;

  return (
    <div className="lineages-section__levels">
      {fields.map((field, levelIndex) => (
        <div key={field.id} className="lineages-section__level">
          <div className="lineages-section__level-inputs">
            <Input
              type="number"
              label="Level"
              min={1}
              max={maxLevel}
              {...register(`${name}.${levelIndex}.level`, {
                valueAsNumber: true,
                validate: (level) =>
                  (Number.isInteger(level) && level >= 1 && level <= maxLevel) ||
                  `Level must be 1 to ${maxLevel}`,
              })}
            />
            <Textarea
              label="Gains"
              rows={2}
              placeholder="For example: You know the Dancing Lights cantrip."
              maxLength={1000}
              {...register(`${name}.${levelIndex}.text`, {
                validate: (text) => text.trim().length > 0 || "Describe what this level grants",
              })}
            />
            <Button type="button" variant="danger" size="sm" onClick={() => remove(levelIndex)}>
              Remove
            </Button>
          </div>
          <FieldErrors
            messages={[
              levelErrors?.[levelIndex]?.level?.message,
              levelErrors?.[levelIndex]?.text?.message,
            ]}
          />
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        // Lineage levels usually step by two (1, 3, 5)
        onClick={() => {
          const highest = Math.max(0, ...levels.map((entry) => entry.level || 0));
          append({ level: highest ? Math.min(maxLevel, highest + 2) : 1, text: "" });
        }}
      >
        + Add Level
      </Button>
    </div>
  );
};

interface LineageOptionsProps extends FormProps {
  lineageIndex: number;
  maxLevel: number;
}

// The options of one lineage (e.g. Drow, High Elf, Wood Elf)
const LineageOptions: React.FC<LineageOptionsProps> = ({
  control,
  register,
  lineageIndex,
  maxLevel,
}) => {
  const name = `lineages.${lineageIndex}.options` as const;
  const { fields, append, remove } = useFieldArray({
    control,
    name,
    rules: {
      validate: (options) =>
        options.length >= 2 || "A lineage needs at least two options to choose from",
    },
  });
  const { errors } = useFormState({ control, name });
  const optionErrors = errors.lineages?.[lineageIndex]?.options;

  return (
    <div className="lineages-section__options">
      {fields.map((field, optionIndex) => (
        <div key={field.id} className="lineages-section__option">
          <div className="lineages-section__option-header">
            <Input
              type="text"
              label={`Option ${optionIndex + 1}`}
              placeholder="For example: Drow"
              maxLength={80}
              {...register(`${name}.${optionIndex}.name`, {
                validate: (value) => value.trim().length > 0 || "An option needs a name",
              })}
            />
            <Button type="button" variant="danger" size="sm" onClick={() => remove(optionIndex)}>
              Remove Option
            </Button>
          </div>
          <FieldErrors messages={[optionErrors?.[optionIndex]?.name?.message]} />
          <Input
            type="text"
            label="Description (Optional)"
            maxLength={500}
            {...register(`${name}.${optionIndex}.description`)}
          />
          <OptionLevels
            control={control}
            register={register}
            lineageIndex={lineageIndex}
            optionIndex={optionIndex}
            maxLevel={maxLevel}
          />
        </div>
      ))}
      <FieldErrors messages={[optionErrors?.root?.message]} />
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => append(EMPTY_LINEAGE_OPTION)}
        disabled={fields.length >= MAX_OPTIONS}
      >
        + Add Option
      </Button>
    </div>
  );
};

interface LineagesSectionProps extends FormProps {
  maxLevel: number; // The system's highest character level
}

/**
 * Edits a race's in-page lineage choices (2024 style, e.g. Elven Lineage):
 * each lineage has options, and each option what it grants at some levels.
 * They're shown as a table on the race page. Larger variants are subraces.
 */
export const LineagesSection: React.FC<LineagesSectionProps> = ({
  control,
  register,
  maxLevel,
}) => {
  const { fields, append, remove } = useFieldArray({ control, name: "lineages" });
  const raceLabel = useRaceLabel();
  const { errors } = useFormState({ control, name: "lineages" });

  return (
    <div className="lineages-section">
      <Label
        description={`Small choices shown as a table on the ${raceLabel({ lowercase: true })} page, such as Elven Lineage. Use a ${raceLabel({ sub: true, lowercase: true })} for a variant that deserves its own page. A ${raceLabel({ sub: true, lowercase: true })} with no lineages shows its parent's.`}
      >
        Lineages
      </Label>

      {fields.map((field, lineageIndex) => (
        <div key={field.id} className="lineages-section__lineage">
          <div className="lineages-section__option-header">
            <Input
              type="text"
              label="Lineage Name"
              placeholder="For example: Elven Lineage"
              maxLength={80}
              {...register(`lineages.${lineageIndex}.name`, {
                validate: (value) => value.trim().length > 0 || "A lineage needs a name",
              })}
            />
            <Button type="button" variant="danger" size="sm" onClick={() => remove(lineageIndex)}>
              Remove Lineage
            </Button>
          </div>
          <FieldErrors messages={[errors.lineages?.[lineageIndex]?.name?.message]} />
          <TextEditor
            control={control}
            name={`lineages.${lineageIndex}.description`}
            defaultValue={field.description}
            label="Description (Optional)"
            placeholder="Shown above the table, e.g. how the choice is made..."
          />
          <LineageOptions
            control={control}
            register={register}
            lineageIndex={lineageIndex}
            maxLevel={maxLevel}
          />
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => append(EMPTY_LINEAGE)}
        disabled={fields.length >= MAX_LINEAGES}
      >
        + Add Lineage
      </Button>
    </div>
  );
};
