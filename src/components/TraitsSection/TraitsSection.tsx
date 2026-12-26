import { toast } from "react-toastify";
import { useLabel } from "../../hooks/useLabel";
import React, { useEffect, useRef, useState } from "react";
import {
  UseFormRegister,
  Control,
  Controller,
  FieldError,
  useFormState,
  useWatch,
} from "react-hook-form";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { AbilityType, TraitType } from "@mod20/types";
import { useTraits } from "../../hooks/useTraits";
import type { ProficiencySources } from "../../hooks/useProficiencySources";
import { useRaceLabel } from "../../hooks/useRaceLabel";
import { EMPTY_RACE_TRAIT, RaceFormData, RaceTraitFormData } from "../../types/adminTypes";
import { validateProficiencyGrants } from "../../utils/proficiencyUtils";
import { ProficiencyGrantsField } from "../ProficiencyGrantsField";
import { FeatGrantsField } from "../FeatGrantsField";
import { validateFeatGrants } from "../../utils/featGrants";
import { PowerGrantsField } from "../PowerGrantsField";
import { FeatureUsesField } from "../FeatureUsesField";
import { FeatureChoicesField } from "../FeatureChoicesField";
import { validateFeatureChoices, validateFeatureUses } from "../../utils/featureUtils";
import { validatePowerGrants } from "../../types/powerGrantForm";
import { Button } from "@mds/ui";
import Input from "../Input/Input";
import Select from "../Select/Select";
import { TiptapEditor } from "../TextEditor/TextEditor";
import Label from "../Label/Label";
import "./TraitsSection.scss";

// A useFieldArray row: the form's trait link plus the row key
type TraitField = RaceTraitFormData & { id: string };

interface CreateTraitData {
  name: string;
  description: string;
}

interface TraitsSectionProps {
  fields: TraitField[];
  register: UseFormRegister<RaceFormData>;
  remove: (index: number) => void;
  append: (value: RaceTraitFormData) => void;
  move: (fromIndex: number, toIndex: number) => void;
  systemSlug: string;
  maxLevel: number; // Highest level a trait can be gained at
  inheritedTraitIds?: string[]; // Traits the race already gets from its parent
  // What proficiency grants can offer: the system's skills, languages, lists and groups
  proficiencySources: ProficiencySources;
  abilities: AbilityType[]; // The system's abilities (feat grant counts)
  control: Control<RaceFormData>;
  onCreateTrait?: (traitData: CreateTraitData) => Promise<TraitType>;
}

interface SortableTraitItemProps {
  field: TraitField;
  index: number;
  register: UseFormRegister<RaceFormData>;
  control: Control<RaceFormData>;
  maxLevel: number;
  remove: (index: number) => void;
  availableTraits: TraitType[];
  usedTraitIds: string[];
  proficiencySources: ProficiencySources;
  systemSlug: string;
  abilities: AbilityType[];
}

const SortableTraitItem: React.FC<SortableTraitItemProps> = ({
  field,
  index,
  register,
  control,
  maxLevel,
  remove,
  availableTraits,
  usedTraitIds,
  proficiencySources,
  systemSlug,
  abilities,
}) => {
  // Choice options can't be picked before the trait is gained
  const traitLevel: string = useWatch({ control, name: `traits.${index}.level` });
  const { errors } = useFormState({ control, name: `traits.${index}` });
  const rowErrors = (
    errors.traits as
      | Array<Partial<Record<keyof RaceTraitFormData, FieldError>>>
      | undefined
  )?.[index];
  const errorMessages = Object.values(rowErrors ?? {})
    .map((error) => error?.message)
    .filter(Boolean);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: field.id });

  const elementRef = useRef<HTMLDivElement | null>(null);

  // Set CSS custom properties for transform and transition
  useEffect(() => {
    if (elementRef.current) {
      elementRef.current.style.setProperty(
        "--dnd-transform",
        CSS.Transform.toString(transform) || "none",
      );
      elementRef.current.style.setProperty(
        "--dnd-transition",
        transition || "none",
      );
    }
  }, [transform, transition]);

  // Combine refs
  const combinedRef = (el: HTMLDivElement | null) => {
    elementRef.current = el;
    setNodeRef(el);
  };

  return (
    <div
      ref={combinedRef}
      className={`traits-section__item ${isDragging ? "traits-section__item--dragging" : ""}`}
    >
      <div
        {...attributes}
        {...listeners}
        className="traits-section__item-drag-handle"
      >
        ⋮⋮
      </div>
      <div className="traits-section__item-select">
        <Select
          label={`Trait ${index + 1}`}
          placeholder="Select a trait..."
          options={availableTraits
            .filter((trait) => !usedTraitIds.includes(trait.id) || field.trait === trait.id)
            .map((trait) => ({
              value: trait.id,
              label: trait.name,
            }))}
          {...register(`traits.${index}.trait` as const, {
            required: "Please select a trait",
          })}
        />
        <div className="traits-section__item-mechanics">
          <Input
            type="number"
            label="Gained at Level"
            placeholder="1"
            min={1}
            max={maxLevel}
            {...register(`traits.${index}.level` as const, {
              validate: (level: string) =>
                !level ||
                (Number.isInteger(Number(level)) &&
                  Number(level) >= 1 &&
                  Number(level) <= maxLevel) ||
                `Level must be 1 to ${maxLevel}`,
            })}
          />
        </div>
        {/* A feature's uses: a race has no class table, so no column amounts */}
        <Controller
          control={control}
          name={`traits.${index}.uses`}
          rules={{ validate: (uses) => !uses || validateFeatureUses(uses) }}
          render={({ field: usesField }) => (
            <FeatureUsesField
              id={`trait-${field.id}-uses`}
              value={usesField.value ?? null}
              onChange={usesField.onChange}
              abilities={abilities}
              columns={[]}
            />
          )}
        />
        <Controller
          control={control}
          name={`traits.${index}.proficiencies`}
          rules={{ validate: validateProficiencyGrants }}
          render={({ field: grantsField }) => (
            <ProficiencyGrantsField
              id={`trait-${field.id}`}
              value={grantsField.value ?? []}
              onChange={grantsField.onChange}
              sources={proficiencySources}
            />
          )}
        />
        <Controller
          control={control}
          name={`traits.${index}.featGrants`}
          rules={{ validate: validateFeatGrants }}
          render={({ field: grantsField }) => (
            <FeatGrantsField
              id={`trait-${field.id}-feats`}
              systemSlug={systemSlug}
              value={grantsField.value ?? []}
              onChange={grantsField.onChange}
              abilities={abilities}
              columns={[]}
            />
          )}
        />
        <Controller
          control={control}
          name={`traits.${index}.powerGrants`}
          rules={{ validate: (grants) => validatePowerGrants(grants ?? [], maxLevel) }}
          render={({ field: grantsField }) => (
            <PowerGrantsField
              id={`trait-${field.id}-powers`}
              systemSlug={systemSlug}
              value={grantsField.value ?? []}
              onChange={grantsField.onChange}
              abilities={abilities}
              columns={[]}
              maxLevel={maxLevel}
            />
          )}
        />
        {/* Choices with a feature's shape (Breath Weapon's damage type) */}
        <Controller
          control={control}
          name={`traits.${index}.choices`}
          rules={{ validate: (choices) => validateFeatureChoices(choices ?? [], Number(traitLevel) || 1, maxLevel) }}
          render={({ field: choicesField }) => (
            <FeatureChoicesField
              id={`trait-${field.id}`}
              value={choicesField.value ?? []}
              onChange={choicesField.onChange}
              featureLevel={Number(traitLevel) || 1}
              maxLevel={maxLevel}
              abilities={abilities}
              columns={[]}
              proficiencySources={proficiencySources}
              systemSlug={systemSlug}
            />
          )}
        />
        {errorMessages.map((message) => (
          <span key={message} className="traits-section__item-error">
            {message}
          </span>
        ))}
      </div>
      <div className="traits-section__item-remove">
        <Button
          type="button"
          variant="danger"
          size="s"
          onClick={() => remove(index)}
        >
          Remove
        </Button>
      </div>
    </div>
  );
};

export const TraitsSection: React.FC<TraitsSectionProps> = ({
  fields,
  register,
  remove,
  append,
  move,
  systemSlug,
  maxLevel,
  inheritedTraitIds = [],
  proficiencySources,
  abilities,
  control,
  onCreateTrait,
}) => {
  const label = useLabel();
  const { data: traits = [], isPending, isError, refetch } = useTraits(systemSlug);
  const raceLabel = useRaceLabel();
  const [isCreatingTrait, setIsCreatingTrait] = useState(false);
  const [newTraitName, setNewTraitName] = useState("");
  const [newTraitDescription, setNewTraitDescription] = useState("");
  const [isSubmittingNewTrait, setIsSubmittingNewTrait] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const oldIndex = fields.findIndex((field) => field.id === active.id);
    const newIndex = fields.findIndex((field) => field.id === over.id);

    // A trait's order is its position in the list
    if (oldIndex !== -1 && newIndex !== -1) {
      move(oldIndex, newIndex);
    }
  };

  const handleAddTrait = () => {
    append(EMPTY_RACE_TRAIT);
  };

  const handleCreateNewTrait = async (): Promise<void> => {
    if (!onCreateTrait || !newTraitName.trim()) return;
    
    const description = newTraitDescription;
    
    setIsSubmittingNewTrait(true);
    
    try {
      const newTrait = await onCreateTrait({
        name: newTraitName.trim(),
        description,
      });
      
      await refetch();
      
      append({ ...EMPTY_RACE_TRAIT, trait: newTrait.id });
      
      resetCreateTraitForm();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create trait",
      );
    } finally {
      setIsSubmittingNewTrait(false);
    }
  };

  const resetCreateTraitForm = (): void => {
    setNewTraitName("");
    setNewTraitDescription("");
    setIsCreatingTrait(false);
  };

  const handleCancelNewTrait = (): void => {
    resetCreateTraitForm();
  };

  // Traits already on the race (its own, or shown from its parent) can't be added again
  const usedTraitIds = [
    ...inheritedTraitIds,
    ...fields.map((field) => field.trait).filter(Boolean),
  ];
  const canAddMoreTraits = usedTraitIds.length < traits.length;
  const isFormDisabled = isSubmittingNewTrait;

  if (isPending) {
    return (
      <div className="traits-section">
        <div className="traits-section__loading">Loading traits...</div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="traits-section">
        <div className="traits-section__error">
          Error loading traits. Please check your connection and try again.
        </div>
      </div>
    );
  }

  if (traits.length === 0) {
    return (
      <div className="traits-section">
        <div className="traits-section__header">
          <h4>{label("trait", { plural: true })}</h4>
          <p>No traits available for this system. Create your first trait below.</p>
        </div>

        {/* Create New Trait Section */}
        {onCreateTrait && (
          <div className="traits-section__create-new">
            <div className="traits-section__create-header">
              <h5>Create New {label("trait")}</h5>
              <p>Create a new trait that will be available for this system.</p>
            </div>

            {!isCreatingTrait ? (
              <Button
                type="button"
                variant="secondary"
                size="s"
                onClick={() => setIsCreatingTrait(true)}
              >
                Create First {label("trait")}
              </Button>
            ) : (
              <div className="traits-section__create-form">
                <div className="traits-section__create-fields">
                  <Input
                    type="text"
                    label={`${label("trait")} Name`}
                    placeholder="Enter trait name..."
                    value={newTraitName}
                    onChange={(e) => setNewTraitName(e.target.value)}
                    disabled={isFormDisabled}
                  />

                  <div>
                    <Label>{label("trait")} Description</Label>
                    <TiptapEditor
                      content={newTraitDescription}
                      onUpdate={setNewTraitDescription}
                      placeholder="Enter trait description..."
                    />
                  </div>
                </div>

                <div className="traits-section__create-actions">
                  <Button
                    type="button"
                    variant="primary"
                    size="s"
                    onClick={handleCreateNewTrait}
                    disabled={!newTraitName.trim() || isFormDisabled}
                  >
                    {isFormDisabled ? "Creating..." : `Create ${label("trait")}`}
                  </Button>
                  <Button
                    type="button"
                    variant="tertiary"
                    size="s"
                    onClick={handleCancelNewTrait}
                    disabled={isFormDisabled}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="traits-section">
      <div className="traits-section__header">
        <h4>{label("trait", { plural: true })}</h4>
        <p>
          Add and order {label("trait", { plural: true, lowercase: true })} for this {raceLabel({ lowercase: true })}. They are
          displayed in the order shown below.
        </p>
      </div>

      {fields.length > 0 && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={fields.map((field) => field.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="traits-section__items">
              {fields.map((field, index) => (
                <SortableTraitItem
                  key={field.id}
                  field={field}
                  index={index}
                  register={register}
                  control={control}
                  maxLevel={maxLevel}
                  remove={remove}
                  availableTraits={traits}
                  usedTraitIds={usedTraitIds}
                  proficiencySources={proficiencySources}
                  systemSlug={systemSlug}
                  abilities={abilities}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <div className="traits-section__actions">
        <Button
          type="button"
          variant="tertiary"
          size="s"
          onClick={handleAddTrait}
          disabled={!canAddMoreTraits}
        >
          {fields.length === 0 ? `Add First ${label("trait")}` : `Add Another ${label("trait")}`}
        </Button>
        {!canAddMoreTraits && traits.length > 0 && (
          <p className="traits-section__max-message">
            All available traits have been added.
          </p>
        )}
      </div>

      {/* Create New Trait Section */}
      {onCreateTrait && (
        <div className="traits-section__create-new">
          <div className="traits-section__create-header">
            <h5>Create New {label("trait")}</h5>
            <p>Create a new trait that will be available for this system.</p>
          </div>
          
          {!isCreatingTrait ? (
            <Button
              type="button"
              variant="secondary"
              size="s"
              onClick={() => setIsCreatingTrait(true)}
            >
              Create New {label("trait")}
            </Button>
          ) : (
            <div className="traits-section__create-form">
              <div className="traits-section__create-fields">
                <Input
                  type="text"
                  label={`${label("trait")} Name`}
                  placeholder="Enter trait name..."
                  value={newTraitName}
                  onChange={(e) => setNewTraitName(e.target.value)}
                  disabled={isFormDisabled}
                />
                
                <div>
                  <Label>{label("trait")} Description</Label>
                  <TiptapEditor
                    content={newTraitDescription}
                    onUpdate={setNewTraitDescription}
                    placeholder="Enter trait description..."
                  />
                </div>
              </div>
              
              <div className="traits-section__create-actions">
                <Button
                  type="button"
                  variant="primary"
                  size="s"
                  onClick={handleCreateNewTrait}
                  disabled={!newTraitName.trim() || isFormDisabled}
                >
                  {isFormDisabled ? "Creating..." : `Create ${label("trait")}`}
                </Button>
                <Button
                  type="button"
                  variant="tertiary"
                  size="s"
                  onClick={handleCancelNewTrait}
                  disabled={isFormDisabled}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};