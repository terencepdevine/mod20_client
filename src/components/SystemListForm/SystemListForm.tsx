import React, { useEffect, useRef } from "react";
import {
  useForm,
  useFieldArray,
  UseFormRegister,
  FieldError,
  Control,
  Controller,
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
import {
  SystemListInput,
  SystemListItemType,
  SystemListKind,
} from "@mod20/types";

import Button from "../Button/Button";
import Checkbox from "../Checkbox/Checkbox";
import ContentTitle from "../ContentTitle/ContentTitle";
import Form from "../Form/Form";
import Input from "../Input/Input";
import TextEditor from "../TextEditor/TextEditor";
import { hasText } from "../../utils/htmlUtils";
import { generateSlug } from "../../utils/slugUtils";
import { SYSTEM_LIST_META } from "../../utils/systemListUtils";
import "./SystemListForm.scss";

const NAME_MAX_LENGTH = 40;

interface SystemListFormValues {
  // itemId, not id: useFieldArray reserves `id` for its own row keys
  items: Array<{ itemId?: string; name: string; description: string; isDefault: boolean }>;
}

interface SystemListFormProps {
  kind: SystemListKind;
  systemSlug: string;
  items: SystemListItemType[];
  isSaving: boolean;
  onSave: (list: SystemListInput) => void;
}

const toFormValues = (items: SystemListItemType[]): SystemListFormValues => ({
  items: items.map((item) => ({
    itemId: item.id,
    name: item.name,
    description: item.description ?? "",
    isDefault: item.isDefault === true,
  })),
});

const toInput = ({ items }: SystemListFormValues): SystemListInput => ({
  items: items.map(({ itemId, name, description, isDefault }) => ({
    id: itemId,
    name: name.trim(),
    description: hasText(description) ? description : undefined,
    ...(isDefault && { isDefault }),
  })),
});

interface SortableListItemProps {
  rowKey: string;
  index: number;
  singular: string;
  register: UseFormRegister<SystemListFormValues>;
  control: Control<SystemListFormValues>;
  validateName: (name: string, index: number) => true | string;
  nameError?: FieldError;
  defaultLabel?: string; // Set for lists with a default item
  onDefaultChange: (index: number, isDefault: boolean) => void;
  onRemove: () => void;
}

const SortableListItem: React.FC<SortableListItemProps> = ({
  rowKey,
  index,
  singular,
  register,
  control,
  validateName,
  nameError,
  defaultLabel,
  onDefaultChange,
  onRemove,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: rowKey });

  // dnd-kit positions the dragged row through CSS custom properties
  const elementRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    elementRef.current?.style.setProperty(
      "--dnd-transform",
      CSS.Transform.toString(transform) || "none",
    );
    elementRef.current?.style.setProperty(
      "--dnd-transition",
      transition || "none",
    );
  }, [transform, transition]);

  const ref = (element: HTMLDivElement | null) => {
    elementRef.current = element;
    setNodeRef(element);
  };

  return (
    <div
      ref={ref}
      className={`system-list-form__item ${isDragging ? "system-list-form__item--dragging" : ""}`}
    >
      <button
        type="button"
        className="system-list-form__drag-handle"
        aria-label={`Reorder ${singular}`}
        {...attributes}
        {...listeners}
      >
        ⋮⋮
      </button>
      <div className="system-list-form__fields">
        <Input
          type="text"
          label="Name"
          placeholder={`Name this ${singular}...`}
          error={!!nameError}
          maxLength={NAME_MAX_LENGTH}
          {...register(`items.${index}.name`, {
            validate: (name) => validateName(name, index),
          })}
        />
        {nameError && (
          <span className="system-list-form__error">{nameError.message}</span>
        )}
        <TextEditor
          control={control}
          name={`items.${index}.description`}
          label="Description (Optional)"
          placeholder={`Describe this ${singular}...`}
        />
        {defaultLabel && (
          // At most one default: checking this row unchecks the others
          <Controller
            control={control}
            name={`items.${index}.isDefault`}
            render={({ field }) => (
              <Checkbox
                id={`system-list-default-${rowKey}`}
                label={defaultLabel}
                checked={field.value}
                onChange={(event) => onDefaultChange(index, event.target.checked)}
              />
            )}
          />
        )}
      </div>
      <Button type="button" variant="danger" size="sm" onClick={onRemove}>
        Remove
      </Button>
    </div>
  );
};

export const SystemListForm: React.FC<SystemListFormProps> = ({
  kind,
  systemSlug,
  items,
  isSaving,
  onSave,
}) => {
  const meta = SYSTEM_LIST_META[kind];

  const {
    control,
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors, isDirty },
  } = useForm<SystemListFormValues>({ defaultValues: toFormValues(items) });

  // A list has at most one default item
  const handleDefaultChange = (index: number, isDefault: boolean) =>
    getValues("items").forEach((_, otherIndex) =>
      setValue(`items.${otherIndex}.isDefault`, isDefault && otherIndex === index, {
        shouldDirty: true,
      }),
    );

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "items",
  });

  // Reload when the saved list changes (after a save, or switching list kind)
  useEffect(() => {
    reset(toFormValues(items));
  }, [items, reset]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    move(
      fields.findIndex((field) => field.id === active.id),
      fields.findIndex((field) => field.id === over.id),
    );
  };

  // Names must be unique once slugified, matching the API's rule
  const validateName = (name: string, index: number): true | string => {
    const trimmed = name.trim();
    if (!trimmed) return "Name is required";
    const slug = generateSlug(trimmed);
    if (!slug) return "Name needs at least one letter or number";
    const clash = getValues("items").find(
      (item, otherIndex) =>
        otherIndex !== index && generateSlug(item.name.trim()) === slug,
    );
    return clash ? `Same name as "${clash.name.trim()}"` : true;
  };

  const submit = handleSubmit((values) => onSave(toInput(values)));
  const saveButtonText = isSaving ? "Saving..." : "Save Changes";

  return (
    <div className="content-wrap">
      <ContentTitle
        systemSlug={systemSlug}
        onSave={submit}
        isSaving={isSaving}
        saveButtonText={saveButtonText}
        saveButtonTargetId="primary-save-button"
      >
        {meta.label}
      </ContentTitle>
      <Form className="system-list-form" onSubmit={submit}>
        <p className="system-list-form__description">{meta.description}</p>

        {fields.length === 0 && (
          <p className="system-list-form__empty">
            This system has no {meta.label.toLowerCase()} yet.
          </p>
        )}

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={fields.map((field) => field.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="system-list-form__list">
              {fields.map((field, index) => (
                <SortableListItem
                  key={field.id}
                  rowKey={field.id}
                  index={index}
                  singular={meta.singular}
                  register={register}
                  control={control}
                  validateName={validateName}
                  nameError={errors.items?.[index]?.name}
                  defaultLabel={meta.defaultLabel}
                  onDefaultChange={handleDefaultChange}
                  onRemove={() => remove(index)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        <div className="system-list-form__actions">
          <Button
            type="button"
            variant="secondary"
            onClick={() => append({ name: "", description: "", isDefault: false })}
          >
            + Add {meta.singular}
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={isSaving || !isDirty}
            id="primary-save-button"
          >
            {saveButtonText}
          </Button>
        </div>
      </Form>
    </div>
  );
};
