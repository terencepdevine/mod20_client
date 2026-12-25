import React from "react";
import {
  DndContext,
  closestCenter,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { AbilityType, RoleColumn } from "@mod20/types";

import { Button } from "@mds/ui";
import Input from "../Input/Input";
import Label from "../Label/Label";
import { ScalingAmountField } from "../ScalingAmountField";
import { SortableListRow } from "../SortableListRow";
import { TiptapEditor } from "../TextEditor/TextEditor";
import {
  FeatureChoiceFormData,
  FeatureChoiceOptionFormData,
  newChoiceOption,
  newFeatureChoice,
} from "../../types/adminTypes";
import { MAX_CHOICE_OPTIONS, MAX_FEATURE_CHOICES } from "../../utils/featureUtils";
import type { ProficiencySources } from "../../hooks/useProficiencySources";
import { OptionGrantsFields } from "../OptionGrantsFields";
import "./FeatureChoicesField.scss";

interface FeatureChoicesFieldProps {
  id: string; // Unique prefix for input ids
  value: FeatureChoiceFormData[];
  onChange: (choices: FeatureChoiceFormData[]) => void;
  featureLevel: number; // Options can't be picked below it
  maxLevel: number;
  abilities: AbilityType[]; // Ability modifier counts
  columns: RoleColumn[]; // Column counts
  // What options can grant: proficiencies, and the system's feats and powers
  proficiencySources: ProficiencySources;
  systemSlug: string;
}

interface ChoiceOptionsProps
  extends Pick<FeatureChoicesFieldProps, "featureLevel" | "maxLevel" | "abilities" | "columns" | "proficiencySources" | "systemSlug"> {
  id: string;
  options: FeatureChoiceOptionFormData[];
  onChange: (options: FeatureChoiceOptionFormData[]) => void;
}

// The options of one choice, reordered by dragging
const ChoiceOptions: React.FC<ChoiceOptionsProps> = ({
  id,
  options,
  onChange,
  featureLevel,
  maxLevel,
  ...grantSources
}) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const keys = options.map((option) => option.key);

  const update = (index: number, changes: Partial<FeatureChoiceOptionFormData>) =>
    onChange(options.map((option, i) => (i === index ? { ...option, ...changes } : option)));

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    onChange(arrayMove(options, keys.indexOf(String(active.id)), keys.indexOf(String(over.id))));
  };

  return (
    <div className="feature-choices-field__options">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={keys} strategy={verticalListSortingStrategy}>
          {options.map((option, index) => {
            const rowId = `${id}-option-${option.key}`;
            return (
              <SortableListRow
                key={option.key}
                rowKey={option.key}
                singular="option"
                onRemove={() => onChange(options.filter((_, i) => i !== index))}
              >
                <div className="feature-choices-field__option-inputs">
                  <Input
                    id={`${rowId}-name`}
                    type="text"
                    label={`Option ${index + 1}`}
                    placeholder="For example: Archery"
                    maxLength={80}
                    value={option.name}
                    onChange={(event) => update(index, { name: event.target.value })}
                  />
                  <Input
                    id={`${rowId}-min-level`}
                    type="number"
                    label="Minimum Level (Optional)"
                    min={featureLevel}
                    max={maxLevel}
                    step={1}
                    value={option.minLevel}
                    onChange={(event) => update(index, { minLevel: event.target.value })}
                  />
                </div>
                <Input
                  id={`${rowId}-prerequisite`}
                  type="text"
                  label="Prerequisite (Optional)"
                  placeholder="For example: Pact of the Blade"
                  maxLength={200}
                  value={option.prerequisite}
                  onChange={(event) => update(index, { prerequisite: event.target.value })}
                />
                <Label>Description (Optional)</Label>
                <TiptapEditor
                  content={option.description}
                  onUpdate={(description) => update(index, { description })}
                  placeholder="What the option does..."
                />
                <OptionGrantsFields
                  id={`${rowId}-grants`}
                  value={option}
                  onChange={(grants) => update(index, grants)}
                  maxLevel={maxLevel}
                  {...grantSources}
                />
              </SortableListRow>
            );
          })}
        </SortableContext>
      </DndContext>
      <Button
        type="button"
        variant="tertiary"
        size="s"
        onClick={() => onChange([...options, newChoiceOption()])}
        disabled={options.length >= MAX_CHOICE_OPTIONS}
      >
        + Add Option
      </Button>
    </div>
  );
};

/**
 * Edits the choices a feature offers (Fighting Style, Metamagic, Eldritch
 * Invocations): each has a name, how many to choose (a scaling amount) and
 * options with an optional minimum level, prerequisite and description, and
 * what picking them grants (Divine Order: Protector's armor training).
 */
export const FeatureChoicesField: React.FC<FeatureChoicesFieldProps> = ({
  id,
  value,
  onChange,
  featureLevel,
  maxLevel,
  abilities,
  columns,
  proficiencySources,
  systemSlug,
}) => {
  const update = (index: number, changes: Partial<FeatureChoiceFormData>) =>
    onChange(value.map((choice, i) => (i === index ? { ...choice, ...changes } : choice)));

  return (
    <div className="feature-choices-field">
      <Label description="Options the player picks from, such as Fighting Styles or Metamagic.">
        Choices
      </Label>

      {value.map((choice, index) => {
        const choiceId = `${id}-choice-${choice.key}`;
        return (
          <div key={choice.key} className="feature-choices-field__choice">
            <div className="feature-choices-field__choice-header">
              <Input
                id={`${choiceId}-name`}
                type="text"
                label="Choice Name"
                placeholder="For example: Metamagic options"
                maxLength={80}
                value={choice.name}
                onChange={(event) => update(index, { name: event.target.value })}
              />
              <Button
                type="button"
                variant="danger"
                size="s"
                onClick={() => onChange(value.filter((_, i) => i !== index))}
              >
                Remove Choice
              </Button>
            </div>
            <ScalingAmountField
              id={`${choiceId}-count`}
              label="How many to choose"
              value={choice.count}
              onChange={(count) => update(index, { count })}
              abilities={abilities}
              columns={columns}
            />
            <ChoiceOptions
              id={choiceId}
              options={choice.options}
              onChange={(options) => update(index, { options })}
              featureLevel={featureLevel}
              maxLevel={maxLevel}
              abilities={abilities}
              columns={columns}
              proficiencySources={proficiencySources}
              systemSlug={systemSlug}
            />
          </div>
        );
      })}

      <Button
        type="button"
        variant="tertiary"
        size="s"
        onClick={() => onChange([...value, newFeatureChoice()])}
        disabled={value.length >= MAX_FEATURE_CHOICES}
      >
        + Add Choice
      </Button>
    </div>
  );
};
