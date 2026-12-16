import React, { useEffect } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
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
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  SystemListItemType,
  TrackDirection,
  TrackInput,
  TrackType,
} from "@mod20/types";
import { Alert, Button } from "@mds/ui";

import Checkbox from "../Checkbox/Checkbox";
import ContentTitle from "../ContentTitle/ContentTitle";
import Form from "../Form/Form";
import FormRow from "../FormRow/FormRow";
import Input from "../Input/Input";
import Select from "../Select/Select";
import { SortableListRow } from "../SortableListRow";
import TextEditor from "../TextEditor/TextEditor";
import { hasText } from "../../utils/htmlUtils";
import {
  LIST_NAME_MAX_LENGTH,
  validateListName,
} from "../../utils/listFormUtils";
import "./TrackForm.scss";

// Matches the API's limit
const ROLL_MAX_LENGTH = 100;

const DIRECTION_OPTIONS: Array<{ value: TrackDirection; label: string }> = [
  { value: "up-is-worse", label: "Higher is worse (fills up, like Stress)" },
  { value: "down-is-worse", label: "Lower is worse (drains, like Sanity)" },
];

// thresholdId, not id: useFieldArray reserves `id` for its own row keys.
// Conditions are ids of the system's conditions list.
interface ThresholdFormValues {
  thresholdId?: string;
  name: string;
  from: number;
  to: number;
  roll: string;
  description: string;
  conditions: string[];
}

interface TrackFormValues {
  name: string;
  description: string;
  min: number;
  max: number;
  start: number;
  direction: TrackDirection;
  thresholds: ThresholdFormValues[];
}

const NEW_TRACK: TrackFormValues = {
  name: "",
  description: "",
  min: 0,
  max: 10,
  start: 0,
  direction: "up-is-worse",
  thresholds: [],
};

const toFormValues = (track?: TrackType): TrackFormValues =>
  track
    ? {
        name: track.name,
        description: track.description ?? "",
        min: track.min,
        max: track.max,
        start: track.start,
        direction: track.direction,
        thresholds: track.thresholds.map((threshold) => ({
          thresholdId: threshold.id,
          name: threshold.name,
          from: threshold.from,
          to: threshold.to,
          roll: threshold.roll ?? "",
          description: threshold.description ?? "",
          conditions: threshold.conditions.map((condition) => condition.id),
        })),
      }
    : NEW_TRACK;

// Empty rich text and roll are sent empty, which clears them on update
const toInput = (values: TrackFormValues): TrackInput => ({
  name: values.name.trim(),
  description: hasText(values.description) ? values.description : "",
  min: values.min,
  max: values.max,
  start: values.start,
  direction: values.direction,
  thresholds: values.thresholds.map((threshold) => ({
    id: threshold.thresholdId,
    name: threshold.name.trim(),
    from: threshold.from,
    to: threshold.to,
    roll: threshold.roll.trim(),
    description: hasText(threshold.description) ? threshold.description : "",
    conditions: threshold.conditions,
  })),
});

const wholeNumber = (value: number): true | string =>
  Number.isInteger(value) || "Must be a whole number";

// The first message among a group of fields, shown once under their row
const firstMessage = (
  ...errors: Array<{ message?: string } | undefined>
): string | undefined => errors.find((error) => error?.message)?.message;

interface TrackFormProps {
  systemSlug: string;
  // Omitted when creating a track
  track?: TrackType;
  // The system's conditions; thresholds can apply them
  conditions: SystemListItemType[];
  isSaving: boolean;
  // The API's message when the last save failed
  saveError?: string;
  onSubmit: (track: TrackInput) => void;
  onDelete?: () => void;
  isDeleting?: boolean;
}

/**
 * Creates or edits one track: its range and direction, and a sortable list of
 * thresholds, each with a roll, conditions and description
 */
export const TrackForm: React.FC<TrackFormProps> = ({
  systemSlug,
  track,
  conditions,
  isSaving,
  saveError,
  onSubmit,
  onDelete,
  isDeleting,
}) => {
  const {
    control,
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors },
  } = useForm<TrackFormValues>({ defaultValues: toFormValues(track) });

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "thresholds",
  });

  // Reload after a save
  useEffect(() => {
    reset(toFormValues(track));
  }, [track, reset]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const rowKeys = fields.map((field) => field.id);
  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    move(rowKeys.indexOf(String(active.id)), rowKeys.indexOf(String(over.id)));
  };

  // Min below max, and start between them
  const validateStart = (start: number): true | string => {
    const { min, max } = getValues();
    if (!Number.isInteger(start)) return "Start must be a whole number";
    if (min >= max) return "Min must be below Max";
    if (start < min || start > max) return `Start must be between ${min} and ${max}`;
    return true;
  };

  // A band lies within the track and doesn't overlap another band
  const validateRange = (index: number): true | string => {
    const { min, max, thresholds } = getValues();
    const { from, to } = thresholds[index];
    if (!Number.isInteger(from) || !Number.isInteger(to)) {
      return "From and To must be whole numbers";
    }
    if (from > to) return "From must not be above To";
    if (from < min || to > max) return `Must stay within ${min} to ${max}`;
    const overlap = thresholds.find(
      (other, otherIndex) =>
        otherIndex !== index && from <= other.to && to >= other.from,
    );
    return overlap ? `Overlaps "${overlap.name.trim()}"` : true;
  };

  const addThreshold = () => {
    const { min, max } = getValues();
    append({
      name: "",
      from: min,
      to: max,
      roll: "",
      description: "",
      conditions: [],
    });
  };

  const submit = handleSubmit((values) => onSubmit(toInput(values)));
  const saveButtonText = isSaving
    ? "Saving..."
    : track
      ? "Save Changes"
      : "Create Track";
  const boundsMessage = firstMessage(errors.min, errors.max, errors.start);

  return (
    <div className="content-wrap">
      <ContentTitle
        systemSlug={systemSlug}
        onSave={submit}
        isSaving={isSaving}
        saveButtonText={saveButtonText}
        saveButtonTargetId="primary-save-button"
        onDelete={onDelete}
        isDeleting={isDeleting}
        entityName={track?.name}
        entityType="track"
      >
        {track ? track.name : "New Track"}
      </ContentTitle>

      <Form className="track-form" onSubmit={submit}>
        {saveError && (
          <Alert status="error" heading="The track wasn't saved">
            {saveError}
          </Alert>
        )}

        <Input
          type="text"
          label="Name"
          placeholder="e.g. Stress"
          error={!!errors.name}
          maxLength={LIST_NAME_MAX_LENGTH}
          {...register("name", {
            validate: (name) => validateListName([name], 0),
          })}
        />
        {errors.name && (
          <span className="track-form__error">{errors.name.message}</span>
        )}

        <FormRow columns={4}>
          <Input
            type="number"
            label="Min"
            error={!!errors.min}
            {...register("min", { valueAsNumber: true, validate: wholeNumber })}
          />
          <Input
            type="number"
            label="Max"
            error={!!errors.max}
            {...register("max", { valueAsNumber: true, validate: wholeNumber })}
          />
          <Input
            type="number"
            label="Start"
            error={!!errors.start}
            {...register("start", {
              valueAsNumber: true,
              validate: validateStart,
            })}
          />
          <Select
            id="track-direction"
            label="Direction"
            options={DIRECTION_OPTIONS}
            {...register("direction")}
          />
        </FormRow>
        {boundsMessage && (
          <span className="track-form__error">{boundsMessage}</span>
        )}

        <TextEditor
          control={control}
          name="description"
          label="Description (Optional)"
          placeholder="Explain how this track works..."
        />

        <section className="track-form__thresholds">
          <h2 className="track-form__thresholds-title heading-xs">
            Thresholds
          </h2>
          <p className="track-form__hint">
            Bands of the track's values and what happens in them, such as
            "Panicked" from 7 to 10. Values are inclusive, bands may not
            overlap, and gaps are allowed. Drag to reorder.
          </p>

          {fields.length === 0 && (
            <p className="track-form__hint">This track has no thresholds yet.</p>
          )}

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={rowKeys} strategy={verticalListSortingStrategy}>
              <div className="track-form__threshold-list">
                {fields.map((field, index) => {
                  const thresholdErrors = errors.thresholds?.[index];
                  const rangeMessage = firstMessage(
                    thresholdErrors?.from,
                    thresholdErrors?.to,
                  );

                  return (
                    <SortableListRow
                      key={field.id}
                      rowKey={field.id}
                      singular="threshold"
                      onRemove={() => remove(index)}
                    >
                      <FormRow columns={3}>
                        <Input
                          type="text"
                          label="Name"
                          placeholder="e.g. Panicked"
                          error={!!thresholdErrors?.name}
                          maxLength={LIST_NAME_MAX_LENGTH}
                          {...register(`thresholds.${index}.name`, {
                            validate: () =>
                              validateListName(
                                getValues("thresholds").map((t) => t.name),
                                index,
                              ),
                          })}
                        />
                        <Input
                          type="number"
                          label="From"
                          error={!!thresholdErrors?.from}
                          {...register(`thresholds.${index}.from`, {
                            valueAsNumber: true,
                            validate: () => validateRange(index),
                          })}
                        />
                        <Input
                          type="number"
                          label="To"
                          error={!!thresholdErrors?.to}
                          {...register(`thresholds.${index}.to`, {
                            valueAsNumber: true,
                          })}
                        />
                      </FormRow>
                      {(thresholdErrors?.name || rangeMessage) && (
                        <span className="track-form__error">
                          {thresholdErrors?.name?.message ?? rangeMessage}
                        </span>
                      )}

                      <Input
                        type="text"
                        label="Roll (Optional)"
                        placeholder="e.g. Wisdom save, DC 10"
                        maxLength={ROLL_MAX_LENGTH}
                        {...register(`thresholds.${index}.roll`)}
                      />

                      <fieldset className="track-form__conditions">
                        <legend className="track-form__conditions-legend">
                          Conditions (Optional)
                        </legend>
                        {conditions.length === 0 ? (
                          <p className="track-form__hint">
                            This system has no conditions yet. Add them under
                            Lists → Conditions.
                          </p>
                        ) : (
                          <Controller
                            control={control}
                            name={`thresholds.${index}.conditions`}
                            render={({ field: { value, onChange } }) => (
                              <div className="track-form__conditions-options">
                                {conditions.map((condition) => (
                                  <Checkbox
                                    key={condition.id}
                                    id={`threshold-${field.id}-${condition.id}`}
                                    label={condition.name}
                                    checked={value.includes(condition.id)}
                                    onChange={(event) =>
                                      onChange(
                                        event.target.checked
                                          ? [...value, condition.id]
                                          : value.filter(
                                              (id) => id !== condition.id,
                                            ),
                                      )
                                    }
                                  />
                                ))}
                              </div>
                            )}
                          />
                        )}
                      </fieldset>

                      <TextEditor
                        control={control}
                        name={`thresholds.${index}.description`}
                        label="Description (Optional)"
                        placeholder="Describe what happens in this band..."
                      />
                    </SortableListRow>
                  );
                })}
              </div>
            </SortableContext>
          </DndContext>

          <div>
            <Button type="button" variant="secondary" size="s" onClick={addThreshold}>
              + Add Threshold
            </Button>
          </div>
        </section>

        <div className="track-form__actions">
          <Button
            type="submit"
            variant="primary"
            disabled={isSaving}
            id="primary-save-button"
          >
            {saveButtonText}
          </Button>
        </div>
      </Form>
    </div>
  );
};
