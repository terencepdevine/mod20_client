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

import { Control, FieldArrayWithId, UseFormRegister } from "react-hook-form";
import { SystemListItemType } from "@mod20/types";
import { LanguageFormData, SystemFormData } from "../../types/adminTypes";
import Input from "../Input/Input";
import Select, { SelectOption } from "../Select/Select";
import { Button } from "@mds/ui";
import TextEditor from "../TextEditor/TextEditor";
import { newDraftKey } from "../../utils/draftKey";
import "./LanguagesFieldArray.scss";

// The system form's language rows (useFieldArray of gameplay.languages)
type LanguageField = FieldArrayWithId<SystemFormData, "gameplay.languages">;

interface LanguagesFieldArrayProps {
  fields: LanguageField[];
  register: UseFormRegister<SystemFormData>;
  remove: (index: number) => void;
  append: (value: LanguageFormData) => void;
  move: (fromIndex: number, toIndex: number) => void;
  control: Control<SystemFormData>;
  // The system's language categories (2024: Standard, Rare)
  categories: SystemListItemType[];
  // What the system calls a language, and languages (its labels)
  words: { singular: string; plural: string };
}

interface SortableLanguageItemProps {
  field: LanguageField;
  index: number;
  register: UseFormRegister<SystemFormData>;
  remove: (index: number) => void;
  control: Control<SystemFormData>;
  categoryOptions: SelectOption[];
}

const SortableLanguageItem: React.FC<SortableLanguageItemProps> = ({
  field,
  index,
  register,
  remove,
  control,
  categoryOptions,
}) => {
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
        <Select
          id={`language-${index}-category`}
          label="Category"
          options={categoryOptions}
          {...register(`gameplay.languages.${index}.category`)}
        />
        <Button
          type="button"
          variant="danger"
          size="s"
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
  categories,
  words,
}) => {
  // Language choices can offer a category: "Choose 2 Standard languages"
  const categoryOptions: SelectOption[] = [
    { value: "", label: "No category" },
    ...categories.map((category) => ({ value: category.id, label: category.name })),
  ];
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
      <h3>{words.plural}</h3>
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
                  categoryOptions={categoryOptions}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <Button
        type="button"
        variant="secondary"
        onClick={() => append({ key: newDraftKey(), name: "", description: "", order: fields.length, category: "" })}
      >
        + Add {words.singular}
      </Button>
    </div>
  );
};
