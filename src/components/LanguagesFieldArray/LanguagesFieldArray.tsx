import React, { useEffect, useRef } from "react";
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

import Input from "../Input/Input";
import Button from "../Button/Button";
import TextEditor from "../TextEditor/TextEditor";
import "./LanguagesFieldArray.scss";

interface LanguagesFieldArrayProps {
  fields: any[];
  register: any;
  remove: (index: number) => void;
  append: (value: { name: string; description?: string; order?: number }) => void;
  move: (fromIndex: number, toIndex: number) => void;
  setValue?: (name: string, value: any) => void;
  control: any;
}

interface SortableLanguageItemProps {
  field: any;
  index: number;
  register: any;
  remove: (index: number) => void;
  control: any;
}

const SortableLanguageItem: React.FC<SortableLanguageItemProps> = ({
  field,
  index,
  register,
  remove,
  control,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: field.id });

  const elementRef = useRef<HTMLDivElement>(null);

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
      className={`language-item ${isDragging ? "language-item--dragging" : ""}`}
    >
      <div className="language-item__header">
        <div className="language-item__drag-handle" {...attributes} {...listeners}>
          <span className="language-item__drag-icon">⋮⋮</span>
        </div>
        <Input
          type="text"
          placeholder="Language name (e.g., Common, Elvish)"
          label="Name"
          {...register(`gameplay.languages.${index}.name`, {
            required: "Language name is required",
          })}
        />
        <Button
          type="button"
          variant="danger"
          size="sm"
          onClick={() => remove(index)}
        >
          Remove
        </Button>
      </div>
      <TextEditor
        control={control}
        name={`gameplay.languages.${index}.description`}
        label="Description"
        placeholder="Describe this language..."
        defaultValue={field.description || ""}
      />
    </div>
  );
};

export const LanguagesFieldArray: React.FC<LanguagesFieldArrayProps> = ({
  fields,
  register,
  remove,
  append,
  move,
  control,
}) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = fields.findIndex((field) => field.id === active.id);
      const newIndex = fields.findIndex((field) => field.id === over.id);

      move(oldIndex, newIndex);
    }
  };

  return (
    <div className="languages-field-array">
      <h3>Languages</h3>
      <p className="languages-field-array__description">
        Define the languages available in this game system
      </p>

      {fields.length > 0 && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={fields.map((f) => f.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="languages-field-array__list">
              {fields.map((field, index) => (
                <SortableLanguageItem
                  key={field.id}
                  field={field}
                  index={index}
                  register={register}
                  remove={remove}
                  control={control}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <Button
        type="button"
        variant="secondary"
        onClick={() => append({ name: "", description: "", order: fields.length })}
      >
        + Add Language
      </Button>
    </div>
  );
};
