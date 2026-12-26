import React from "react";
import { useLabel } from "../../hooks/useLabel";
import { AbilityType, SystemListItemType } from "@mod20/types";
import {
  Control,
  Controller,
  UseFormRegister,
  useFieldArray,
  useFormState,
  useWatch,
} from "react-hook-form";

import { Button } from "@mds/ui";
import Input from "../Input/Input";
import Label from "../Label/Label";
import { PowerGrantsField } from "../PowerGrantsField";
import { CheckboxGroup } from "../CheckboxGroup/CheckboxGroup";
import { LineageOptionEffects } from "../LineageOptionEffects";
import type { ProficiencySources } from "../../hooks/useProficiencySources";
import Textarea from "../Textarea/Textarea";
import TextEditor from "../TextEditor/TextEditor";
import { useRaceLabel } from "../../hooks/useRaceLabel";
import {
  EMPTY_LINEAGE,
  EMPTY_LINEAGE_OPTION,
  RaceFormData,
} from "../../types/adminTypes";
import { validatePowerGrants } from "../../types/powerGrantForm";
import "./LineagesSection.scss";

// The API's limits
const MAX_LINEAGES = 5;
const MAX_OPTIONS = 12;

interface FormProps {
  control: Control<RaceFormData>;
  register: UseFormRegister<RaceFormData>;
  systemSlug: string; // Power grants come from the system's powers
  abilities: AbilityType[];
  maxLevel: number; // The system's highest character level
  // What option mechanics pick from
  damageTypes: SystemListItemType[];
  senseTypes: SystemListItemType[];
  movementTypes: SystemListItemType[];
  proficiencySources: ProficiencySources;
}

// Shows the first message among errors, if any
const FieldErrors: React.FC<{ messages: Array<string | undefined> }> = ({ messages }) => {
  const message = messages.find(Boolean);
  return message ? <span className="lineages-section__error">{message}</span> : null;
};

interface OptionLevelsProps extends FormProps {
  lineageIndex: number;
  optionIndex: number;
}

// The levels of one option: what it grants at each character level
const OptionLevels: React.FC<OptionLevelsProps> = ({
  control,
  register,
  systemSlug,
  abilities,
  maxLevel,
  lineageIndex,
  optionIndex,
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
            <Button type="button" variant="danger" size="s" onClick={() => remove(levelIndex)}>
              Remove
            </Button>
          </div>
          <Controller
            control={control}
            name={`${name}.${levelIndex}.powerGrants`}
            rules={{ validate: (grants) => validatePowerGrants(grants, maxLevel) }}
            render={({ field: grantsField }) => (
              <PowerGrantsField
                id={`lineage-level-${field.id}-powers`}
                systemSlug={systemSlug}
                value={grantsField.value}
                onChange={grantsField.onChange}
                abilities={abilities}
                columns={[]}
                maxLevel={maxLevel}
              />
            )}
          />
          <FieldErrors
            messages={[
              levelErrors?.[levelIndex]?.level?.message,
              levelErrors?.[levelIndex]?.text?.message,
              levelErrors?.[levelIndex]?.powerGrants?.message,
            ]}
          />
        </div>
      ))}
      <Button
        type="button"
        variant="tertiary"
        size="s"
        // Lineage levels usually step by two (1, 3, 5)
        onClick={() => {
          const highest = Math.max(0, ...levels.map((entry) => entry.level || 0));
          append({ level: highest ? Math.min(maxLevel, highest + 2) : 1, text: "", powerGrants: [] });
        }}
      >
        + Add Level
      </Button>
    </div>
  );
};

interface LineageOptionsProps extends FormProps {
  lineageIndex: number;
}

// The options of one lineage (e.g. Drow, High Elf, Wood Elf)
const LineageOptions: React.FC<LineageOptionsProps> = ({ lineageIndex, ...form }) => {
  const { control, register } = form;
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
            <Button type="button" variant="danger" size="s" onClick={() => remove(optionIndex)}>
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
          <OptionLevels {...form} lineageIndex={lineageIndex} optionIndex={optionIndex} />
          <LineageOptionEffects
            control={control}
            lineageIndex={lineageIndex}
            optionIndex={optionIndex}
            damageTypes={form.damageTypes}
            senseTypes={form.senseTypes}
            movementTypes={form.movementTypes}
            proficiencySources={form.proficiencySources}
          />
        </div>
      ))}
      <FieldErrors messages={[optionErrors?.root?.message]} />
      <Button
        type="button"
        variant="tertiary"
        size="s"
        onClick={() => append(EMPTY_LINEAGE_OPTION)}
        disabled={fields.length >= MAX_OPTIONS}
      >
        + Add Option
      </Button>
    </div>
  );
};

type LineagesSectionProps = FormProps;

/**
 * Edits a race's in-page lineage choices (2024 style, e.g. Elven Lineage):
 * each lineage has options, and each option what it grants at some levels.
 * They're shown as a table on the race page. Larger variants are subraces.
 */
export const LineagesSection: React.FC<LineagesSectionProps> = (form) => {
  const label = useLabel();
  const { control, register } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "lineages" });
  const raceLabel = useRaceLabel();
  const { errors } = useFormState({ control, name: "lineages" });

  return (
    <div className="lineages-section">
      <Label
        description={`Small choices shown as a table on the ${raceLabel({ lowercase: true })} page, such as Elven Lineage. Use a ${raceLabel({ sub: true, lowercase: true })} for a variant that deserves its own page. A ${raceLabel({ sub: true, lowercase: true })} with no lineages shows its parent's.`}
      >
        {label("lineage", { plural: true })}
      </Label>

      {fields.map((field, lineageIndex) => (
        <div key={field.id} className="lineages-section__lineage">
          <div className="lineages-section__option-header">
            <Input
              type="text"
              label={`${label("lineage")} Name`}
              placeholder="For example: Elven Lineage"
              maxLength={80}
              {...register(`lineages.${lineageIndex}.name`, {
                validate: (value) => value.trim().length > 0 || "A lineage needs a name",
              })}
            />
            <Button type="button" variant="danger" size="s" onClick={() => remove(lineageIndex)}>
              Remove {label("lineage")}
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
          <Controller
            control={control}
            name={`lineages.${lineageIndex}.castingAbilities`}
            render={({ field: abilitiesField }) => (
              <div className="lineages-section__casting-abilities">
                <Label description={'The abilities the player picks the spellcasting ability from. Power grants below can then use "the player\'s choice", limited to these.'}>
                  Spellcasting Ability (Optional)
                </Label>
                <CheckboxGroup
                  id={`lineage-${lineageIndex}-casting-abilities`}
                  options={form.abilities.map((ability) => ({ value: ability.id, label: ability.name }))}
                  value={abilitiesField.value ?? []}
                  onChange={abilitiesField.onChange}
                />
              </div>
            )}
          />
          <LineageOptions {...form} lineageIndex={lineageIndex} />
        </div>
      ))}

      <Button
        type="button"
        variant="tertiary"
        size="s"
        onClick={() => append(EMPTY_LINEAGE)}
        disabled={fields.length >= MAX_LINEAGES}
      >
        + Add {label("lineage")}
      </Button>
    </div>
  );
};
