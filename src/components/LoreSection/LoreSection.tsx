import React, { useEffect, useRef } from "react";
import {
  Control,
  UseFormRegister,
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

import Button from "../Button/Button";
import Input from "../Input/Input";
import Label from "../Label/Label";
import TextEditor from "../TextEditor/TextEditor";
import { useRaceLabel } from "../../hooks/useRaceLabel";
import {
  LORE_SECTION_PRESETS,
  RaceFormData,
  RaceLoreSectionFormData,
} from "../../types/adminTypes";
import "./LoreSection.scss";

// The API allows at most this many sections per race
const MAX_LORE_SECTIONS = 20;

interface LoreSectionProps {
  control: Control<RaceFormData>;
  register: UseFormRegister<RaceFormData>;
}

interface SortableLoreItemProps {
  rowKey: string; // useFieldArray row key
  index: number;
  section: RaceLoreSectionFormData; // Values the row started with
  control: Control<RaceFormData>;
  register: UseFormRegister<RaceFormData>;
  onRemove: () => void;
}

const SortableLoreItem: React.FC<SortableLoreItemProps> = ({
  rowKey,
  index,
  section,
  control,
  register,
  onRemove,
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: rowKey });
  const { errors } = useFormState({ control, name: `lore.${index}.title` });
  const titleError = errors.lore?.[index]?.title?.message;

  // Drag position goes through CSS custom properties
  const elementRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    elementRef.current?.style.setProperty(
      "--dnd-transform",
      CSS.Transform.toString(transform) || "none",
    );
    elementRef.current?.style.setProperty("--dnd-transition", transition || "none");
  }, [transform, transition]);

  return (
    <div
      ref={(element) => {
        elementRef.current = element;
        setNodeRef(element);
      }}
      className={`lore-section__item${isDragging ? " lore-section__item--dragging" : ""}`}
    >
      <div
        {...attributes}
        {...listeners}
        className="lore-section__drag-handle"
        aria-label="Drag to reorder"
      >
        ⋮⋮
      </div>
      <div className="lore-section__fields">
        <Input
          type="text"
          label="Title"
          maxLength={80}
          {...register(`lore.${index}.title`, {
            validate: (title) => title.trim().length > 0 || "A section needs a title",
          })}
        />
        {titleError && <span className="lore-section__error">{titleError}</span>}
        <TextEditor
          control={control}
          name={`lore.${index}.body`}
          defaultValue={section.body}
          label="Text"
          placeholder="Write this section..."
        />
      </div>
      <Button type="button" variant="danger" size="sm" onClick={onRemove}>
        Remove
      </Button>
    </div>
  );
};

/**
 * Edits a race's lore: titled rich-text sections (Appearance, Culture, ...)
 * in drag-and-drop order. Order is the position, set on submit.
 */
export const LoreSection: React.FC<LoreSectionProps> = ({ control, register }) => {
  const { fields, append, remove, move } = useFieldArray({ control, name: "lore" });
  const raceLabel = useRaceLabel();
  const sections = useWatch({ control, name: "lore" }) ?? [];
  const usedTitles = new Set(sections.map((section) => section.title.trim().toLowerCase()));
  const canAdd = fields.length < MAX_LORE_SECTIONS;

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

  const addSection = (title: string) => append({ sectionId: "", title, body: "" });

  return (
    <div className="lore-section">
      <Label description={`Titled sections about the ${raceLabel({ lowercase: true })}, such as Appearance or Culture, shown after its traits. Drag to reorder. A ${raceLabel({ sub: true, lowercase: true })} with none shows its parent's.`}>
        Lore
      </Label>

      {fields.length > 0 && (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext
            items={fields.map((field) => field.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="lore-section__items">
              {fields.map((field, index) => (
                <SortableLoreItem
                  key={field.id}
                  rowKey={field.id}
                  index={index}
                  section={field}
                  control={control}
                  register={register}
                  onRemove={() => remove(index)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <div className="lore-section__add">
        <span className="lore-section__add-label">Add section:</span>
        {LORE_SECTION_PRESETS.map((title) => (
          <Button
            key={title}
            type="button"
            variant="outline"
            size="sm"
            onClick={() => addSection(title)}
            disabled={!canAdd || usedTitles.has(title.toLowerCase())}
          >
            + {title}
          </Button>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => addSection("")}
          disabled={!canAdd}
        >
          + Custom
        </Button>
      </div>
      {!canAdd && (
        <p className="lore-section__hint">
          A {raceLabel({ lowercase: true })} can have up to {MAX_LORE_SECTIONS} lore sections.
        </p>
      )}
    </div>
  );
};
