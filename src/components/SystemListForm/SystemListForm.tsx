import React, { useEffect } from "react";
import {
  useForm,
  useFieldArray,
  UseFormRegister,
  FieldError,
  Control,
  Controller,
} from "react-hook-form";
import {
  SystemListInput,
  SystemListItemType,
  SystemListKind,
  SystemListLinkField,
  TimeUnitKind,
} from "@mod20/types";

import Checkbox from "../Checkbox/Checkbox";
import Input from "../Input/Input";
import Select, { SelectOption } from "../Select/Select";
import { SortableListForm } from "../SortableListForm";
import { SortableListRow } from "../SortableListRow";
import TextEditor from "../TextEditor/TextEditor";
import { hasText } from "../../utils/htmlUtils";
import {
  LIST_NAME_MAX_LENGTH,
  validateListName,
} from "../../utils/listFormUtils";
import { SYSTEM_LIST_META } from "../../utils/systemListUtils";

interface SystemListFormValues {
  // itemId, not id: useFieldArray reserves `id` for its own row keys
  items: Array<{
    itemId?: string;
    name: string;
    description: string;
    isDefault: boolean;
    link: string; // The linked item's id (the list's link field), or "" for none
    timeKind: TimeUnitKind; // Time units: what the item measures
  }>;
}

// What a time unit can measure, for its select
const TIME_KIND_OPTIONS: SelectOption[] = [
  { value: "action", label: "Action type" },
  { value: "reaction", label: "Reaction (has a trigger)" },
  { value: "length", label: "Length of time" },
];

interface SystemListFormProps {
  kind: SystemListKind;
  systemSlug: string;
  items: SystemListItemType[];
  // Lists with a link: the items of the linked list (a tool's groups)
  linkItems: SystemListItemType[];
  isSaving: boolean;
  onSave: (list: SystemListInput) => void;
}

// linkField: the list's link field (SYSTEM_LIST_META), if it has one
const toFormValues = (
  items: SystemListItemType[],
  linkField?: SystemListLinkField,
): SystemListFormValues => ({
  items: items.map((item) => ({
    itemId: item.id,
    name: item.name,
    description: item.description ?? "",
    isDefault: item.isDefault === true,
    link: (linkField && item[linkField]) ?? "",
    timeKind: item.timeKind ?? "action",
  })),
});

const toInput = (
  { items }: SystemListFormValues,
  linkField?: SystemListLinkField,
  hasTimeKind?: boolean,
): SystemListInput => ({
  items: items.map(({ itemId, name, description, isDefault, link, timeKind }) => ({
    id: itemId,
    name: name.trim(),
    description: hasText(description) ? description : undefined,
    ...(isDefault && { isDefault }),
    ...(linkField && link && { [linkField]: link }),
    ...(hasTimeKind && { timeKind }),
  })),
});

interface SystemListRowProps {
  rowKey: string;
  index: number;
  singular: string;
  register: UseFormRegister<SystemListFormValues>;
  control: Control<SystemListFormValues>;
  validateName: (index: number) => true | string;
  nameError?: FieldError;
  defaultLabel?: string; // Set for lists with a default item
  // Set for lists with a link: its select's label and options
  link?: { label: string; options: SelectOption[] };
  hasTimeKind?: boolean; // Set for time units: a select of what it measures
  onDefaultChange: (index: number, isDefault: boolean) => void;
  onRemove: () => void;
}

const SystemListRow: React.FC<SystemListRowProps> = ({
  rowKey,
  index,
  singular,
  register,
  control,
  validateName,
  nameError,
  defaultLabel,
  link,
  hasTimeKind,
  onDefaultChange,
  onRemove,
}) => (
  <SortableListRow rowKey={rowKey} singular={singular} onRemove={onRemove}>
    <Input
      type="text"
      label="Name"
      placeholder={`Name this ${singular}...`}
      error={!!nameError}
      maxLength={LIST_NAME_MAX_LENGTH}
      {...register(`items.${index}.name`, {
        validate: () => validateName(index),
      })}
    />
    {nameError && (
      <span className="sortable-list-form__error">{nameError.message}</span>
    )}
    {link && (
      <Select
        id={`system-list-link-${rowKey}`}
        label={link.label}
        options={link.options}
        {...register(`items.${index}.link`)}
      />
    )}
    <TextEditor
      control={control}
      name={`items.${index}.description`}
      label="Description (Optional)"
      placeholder={`Describe this ${singular}...`}
    />
    {hasTimeKind && (
      <Select
        id={`system-list-time-kind-${rowKey}`}
        label="Measures"
        options={TIME_KIND_OPTIONS}
        {...register(`items.${index}.timeKind`)}
      />
    )}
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
  </SortableListRow>
);

export const SystemListForm: React.FC<SystemListFormProps> = ({
  kind,
  systemSlug,
  items,
  linkItems,
  isSaving,
  onSave,
}) => {
  const meta = SYSTEM_LIST_META[kind];
  const linkField = meta.link?.field;
  const link = meta.link && {
    label: meta.link.label,
    options: [
      { value: "", label: meta.link.noneLabel },
      ...linkItems.map((item) => ({ value: item.id, label: item.name })),
    ],
  };

  const {
    control,
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors, isDirty },
  } = useForm<SystemListFormValues>({
    defaultValues: toFormValues(items, linkField),
  });

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "items",
  });

  // Reload when the saved list changes (after a save, or switching list kind)
  useEffect(() => {
    reset(toFormValues(items, linkField));
  }, [items, linkField, reset]);

  // A list has at most one default item
  const handleDefaultChange = (index: number, isDefault: boolean) =>
    getValues("items").forEach((_, otherIndex) =>
      setValue(
        `items.${otherIndex}.isDefault`,
        isDefault && otherIndex === index,
        {
          shouldDirty: true,
        },
      ),
    );

  const validateName = (index: number) =>
    validateListName(
      getValues("items").map((item) => item.name),
      index,
    );

  return (
    <SortableListForm
      systemSlug={systemSlug}
      title={meta.label}
      description={meta.description}
      emptyText={`This system has no ${meta.label.toLowerCase()} yet.`}
      rowKeys={fields.map((field) => field.id)}
      onMove={move}
      addLabel={`+ Add ${meta.singular}`}
      onAdd={() => append({ name: "", description: "", isDefault: false, link: "", timeKind: "action" })}
      isSaving={isSaving}
      isDirty={isDirty}
      onSubmit={handleSubmit((values) => onSave(toInput(values, linkField, meta.hasTimeKind)))}
    >
      {fields.map((field, index) => (
        <SystemListRow
          key={field.id}
          rowKey={field.id}
          index={index}
          singular={meta.singular}
          register={register}
          control={control}
          validateName={validateName}
          nameError={errors.items?.[index]?.name}
          defaultLabel={meta.defaultLabel}
          link={link}
          hasTimeKind={meta.hasTimeKind}
          onDefaultChange={handleDefaultChange}
          onRemove={() => remove(index)}
        />
      ))}
    </SortableListForm>
  );
};
