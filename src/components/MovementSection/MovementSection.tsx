import React, { useEffect, useRef } from "react";
import {
  Control,
  UseFormRegister,
  UseFormSetValue,
  useFieldArray,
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
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { SystemListItemType } from "@mod20/types";

import Button from "../Button/Button";
import Input from "../Input/Input";
import Label from "../Label/Label";
import Select from "../Select/Select";
import { useRaceLabel } from "../../hooks/useRaceLabel";
import {
  EMPTY_RACE_MOVEMENT,
  RaceFormData,
  RaceMovementFormData,
} from "../../types/adminTypes";
import "./MovementSection.scss";

const MODE_OPTIONS = [
  { value: "speed", label: "Speed (ft)" },
  { value: "equalTo", label: "Equal to" },
];

interface MovementSectionProps {
  control: Control<RaceFormData>;
  register: UseFormRegister<RaceFormData>;
  setValue: UseFormSetValue<RaceFormData>;
  movementTypes: SystemListItemType[]; // The system's movement-types list
}

interface MovementRowProps {
  rowKey: string;
  index: number;
  rows: RaceMovementFormData[];
  movementTypes: SystemListItemType[];
  control: Control<RaceFormData>;
  register: UseFormRegister<RaceFormData>;
  onRemove: () => void;
}

const MovementRow: React.FC<MovementRowProps> = ({
  rowKey,
  index,
  rows,
  movementTypes,
  control,
  register,
  onRemove,
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: rowKey });
  const { errors } = useFormState({ control, name: `movement.${index}` });
  const rowErrors = errors.movement?.[index];

  // Drag position goes through CSS custom properties
  const elementRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    elementRef.current?.style.setProperty(
      "--dnd-transform",
      CSS.Transform.toString(transform) || "none",
    );
    elementRef.current?.style.setProperty("--dnd-transition", transition || "none");
  }, [transform, transition]);

  const row = rows[index];
  const nameOf = (typeId: string) =>
    movementTypes.find((type) => type.id === typeId)?.name ?? "";

  // Each type once per race
  const typeOptions = movementTypes
    .filter(
      (type) =>
        type.id === row?.movementType ||
        !rows.some((other) => other.movementType === type.id),
    )
    .map((type) => ({ value: type.id, label: type.name }));

  // "Equal to" another row that has a speed of its own
  const equalToOptions = rows
    .filter(
      (other, otherIndex) =>
        otherIndex !== index && other.movementType && other.speedMode === "speed",
    )
    .map((other) => ({ value: other.movementType, label: nameOf(other.movementType) }));

  return (
    <div
      ref={(element) => {
        elementRef.current = element;
        setNodeRef(element);
      }}
      className={`movement-section__item${isDragging ? " movement-section__item--dragging" : ""}`}
    >
      <div
        {...attributes}
        {...listeners}
        className="movement-section__drag-handle"
        aria-label="Drag to reorder"
      >
        ⋮⋮
      </div>
      <div className="movement-section__fields">
        <div className="movement-section__inputs">
          <Select
            label="Movement"
            placeholder="Select a movement type..."
            options={typeOptions}
            {...register(`movement.${index}.movementType`, {
              required: "Pick a movement type",
            })}
          />
          <Select
            label="Speed"
            options={MODE_OPTIONS}
            {...register(`movement.${index}.speedMode`)}
          />
          {row?.speedMode === "equalTo" ? (
            <Select
              label="Equal to"
              placeholder="Select a movement..."
              options={equalToOptions}
              {...register(`movement.${index}.equalTo`, {
                // The target must be another row that has its own speed
                validate: (equalTo, values) =>
                  values.movement[index]?.speedMode !== "equalTo" ||
                  values.movement.some(
                    (other, otherIndex) =>
                      otherIndex !== index &&
                      other.movementType === equalTo &&
                      other.speedMode === "speed",
                  ) ||
                  "Pick a movement with its own speed",
              })}
            />
          ) : (
            <Input
              type="number"
              label="Feet"
              min={0}
              {...register(`movement.${index}.speed`, {
                validate: (speed, values) =>
                  values.movement[index]?.speedMode !== "speed" ||
                  (speed !== "" && Number.isInteger(Number(speed)) && Number(speed) >= 0) ||
                  "Speed must be a whole number of feet",
              })}
            />
          )}
          <Input
            type="text"
            label="Note (Optional)"
            placeholder="For example: while not wearing heavy armor"
            maxLength={200}
            {...register(`movement.${index}.note`)}
          />
        </div>
        {[rowErrors?.movementType, rowErrors?.speed, rowErrors?.equalTo].map(
          (error) =>
            error?.message && (
              <span key={error.message} className="movement-section__error">
                {error.message}
              </span>
            ),
        )}
      </div>
      <Button type="button" variant="danger" size="sm" onClick={onRemove}>
        Remove
      </Button>
    </div>
  );
};

/**
 * Edits a race's movement: each row is a type from the system's movement-types
 * list with a speed in feet, or "equal to" another row's speed. Rows are
 * ordered by dragging; order is set from position on submit.
 */
export const MovementSection: React.FC<MovementSectionProps> = ({
  control,
  register,
  setValue,
  movementTypes,
}) => {
  const { fields, append, remove, move } = useFieldArray({ control, name: "movement" });
  const raceLabel = useRaceLabel();
  const rows = useWatch({ control, name: "movement" }) ?? [];

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = fields.findIndex((field) => field.id === active.id);
    const to = fields.findIndex((field) => field.id === over.id);
    if (from !== -1 && to !== -1) move(from, to);
  };

  // Removing a row also clears "equal to" links that pointed at its type
  const removeRow = (index: number) => {
    const removedType = rows[index]?.movementType;
    rows.forEach((row, rowIndex) => {
      if (rowIndex !== index && removedType && row.equalTo === removedType) {
        setValue(`movement.${rowIndex}.equalTo`, "", { shouldDirty: true });
      }
    });
    remove(index);
  };

  return (
    <div className="movement-section">
      <Label
        description={`Ways this ${raceLabel({ lowercase: true })} moves, from the system's Movement Types list. A speed is a number of feet or equal to another of its movements. A ${raceLabel({ sub: true, lowercase: true })} with none shows its parent's.`}
      >
        Movement
      </Label>

      {fields.length > 0 && (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext
            items={fields.map((field) => field.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="movement-section__items">
              {fields.map((field, index) => (
                <MovementRow
                  key={field.id}
                  rowKey={field.id}
                  index={index}
                  rows={rows}
                  movementTypes={movementTypes}
                  control={control}
                  register={register}
                  onRemove={() => removeRow(index)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {movementTypes.length === 0 ? (
        <p className="movement-section__hint">
          This system has no movement types yet. Add them under Lists → Movement Types.
        </p>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => append(EMPTY_RACE_MOVEMENT)}
          disabled={fields.length >= movementTypes.length}
        >
          + Add Movement
        </Button>
      )}
    </div>
  );
};
