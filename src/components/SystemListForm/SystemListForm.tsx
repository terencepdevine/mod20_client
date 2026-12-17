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
    group: string; // Group item id, or "" for none
  }>;
}

interface SystemListFormProps {
  kind: SystemListKind;
  systemSlug: string;
  items: SystemListItemType[];
  // Lists with a groupKind: the groups items can belong to
  groups: SystemListItemType[];
  isSaving: boolean;
  onSave: (list: SystemListInput) => void;
}

const toFormValues = (items: SystemListItemType[]): SystemListFormValues => ({
  items: items.map((item) => ({
    itemId: item.id,
    name: item.name,
    description: item.description ?? "",
    isDefault: item.isDefault === true,
    group: item.group ?? "",
  })),
});

const toInput = ({ items }: SystemListFormValues): SystemListInput => ({
  items: items.map(({ itemId, name, description, isDefault, group }) => ({
    id: itemId,
    name: name.trim(),
    description: hasText(description) ? description : undefined,
    ...(isDefault && { isDefault }),
    ...(group && { group }),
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
  groupOptions?: SelectOption[]; // Set for lists with groups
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
  groupOptions,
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
    {groupOptions && (
      <Select
        id={`system-list-group-${rowKey}`}
        label="Group"
        options={groupOptions}
        {...register(`items.${index}.group`)}
      />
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
  </SortableListRow>
);

export const SystemListForm: React.FC<SystemListFormProps> = ({
  kind,
  systemSlug,
  items,
  groups,
  isSaving,
  onSave,
}) => {
  const meta = SYSTEM_LIST_META[kind];
  const groupOptions = meta.groupKind
    ? [
        { value: "", label: "No group" },
        ...groups.map((group) => ({ value: group.id, label: group.name })),
      ]
    : undefined;

  const {
    control,
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors, isDirty },
  } = useForm<SystemListFormValues>({ defaultValues: toFormValues(items) });

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "items",
  });

  // Reload when the saved list changes (after a save, or switching list kind)
  useEffect(() => {
    reset(toFormValues(items));
  }, [items, reset]);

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
      onAdd={() => append({ name: "", description: "", isDefault: false, group: "" })}
      isSaving={isSaving}
      isDirty={isDirty}
      onSubmit={handleSubmit((values) => onSave(toInput(values)))}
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
          groupOptions={groupOptions}
          onDefaultChange={handleDefaultChange}
          onRemove={() => remove(index)}
        />
      ))}
    </SortableListForm>
  );
};
