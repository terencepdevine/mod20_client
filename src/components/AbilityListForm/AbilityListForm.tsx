import React, { useEffect } from "react";
import { useLabel } from "../../hooks/useLabel";
import { useFieldArray, useForm } from "react-hook-form";
import { AbilityListInput, AbilityType } from "@mod20/types";

import Input from "../Input/Input";
import { SortableListForm } from "../SortableListForm";
import { SortableListRow } from "../SortableListRow";
import TextEditor from "../TextEditor/TextEditor";
import { hasText } from "../../utils/htmlUtils";
import { getAbilityAbbreviation } from "../../utils/formUtils";
import {
  LIST_NAME_MAX_LENGTH,
  validateListName,
} from "../../utils/listFormUtils";

// Matches the API's limit
const ABBR_MAX_LENGTH = 6;

interface AbilityListFormValues {
  // abilityId, not id: useFieldArray reserves `id` for its own row keys
  items: Array<{
    abilityId?: string;
    name: string;
    abbr: string;
    description: string;
  }>;
}

interface AbilityListFormProps {
  systemSlug: string;
  abilities: AbilityType[];
  isSaving: boolean;
  onSave: (list: AbilityListInput) => void;
}

const toFormValues = (abilities: AbilityType[]): AbilityListFormValues => ({
  items: abilities.map((ability) => ({
    abilityId: ability.id,
    name: ability.name,
    abbr: ability.abbr ?? "",
    description: ability.description ?? "",
  })),
});

const toInput = ({ items }: AbilityListFormValues): AbilityListInput => ({
  items: items.map(({ abilityId, name, abbr, description }) => ({
    id: abilityId,
    name: name.trim(),
    abbr: abbr.trim() || undefined,
    description: hasText(description) ? description : undefined,
  })),
});

/**
 * Edits a system's abilities as one ordered list
 */
export const AbilityListForm: React.FC<AbilityListFormProps> = ({
  systemSlug,
  abilities,
  isSaving,
  onSave,
}) => {
  const label = useLabel();
  const {
    control,
    register,
    handleSubmit,
    reset,
    getValues,
    watch,
    formState: { errors, isDirty },
  } = useForm<AbilityListFormValues>({
    defaultValues: toFormValues(abilities),
  });

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "items",
  });

  // Reload after a save
  useEffect(() => {
    reset(toFormValues(abilities));
  }, [abilities, reset]);

  const items = watch("items");

  return (
    <SortableListForm
      systemSlug={systemSlug}
      title={label("ability", { plural: true })}
      description="The abilities characters are rated in, such as Strength. Skills, roles and saving throws refer to them. Drag to reorder."
      emptyText="This system has no abilities yet."
      rowKeys={fields.map((field) => field.id)}
      onMove={move}
      addLabel={`+ Add ${label("ability")}`}
      onAdd={() => append({ name: "", abbr: "", description: "" })}
      isSaving={isSaving}
      isDirty={isDirty}
      onSubmit={handleSubmit((values) => onSave(toInput(values)))}
    >
      {fields.map((field, index) => {
        const nameError = errors.items?.[index]?.name;
        const abbrError = errors.items?.[index]?.abbr;

        return (
          <SortableListRow
            key={field.id}
            rowKey={field.id}
            singular="ability"
            onRemove={() => remove(index)}
          >
            <Input
              type="text"
              label="Name"
              placeholder="Name this ability..."
              error={!!nameError}
              maxLength={LIST_NAME_MAX_LENGTH}
              {...register(`items.${index}.name`, {
                validate: () =>
                  validateListName(
                    getValues("items").map((item) => item.name),
                    index,
                  ),
              })}
            />
            {nameError && (
              <span className="sortable-list-form__error">
                {nameError.message}
              </span>
            )}
            <Input
              type="text"
              label="Abbreviation (Optional)"
              // Blank uses the abbreviation derived from the name
              placeholder={getAbilityAbbreviation({
                name: items?.[index]?.name,
              })}
              error={!!abbrError}
              maxLength={ABBR_MAX_LENGTH}
              {...register(`items.${index}.abbr`)}
            />
            <TextEditor
              control={control}
              name={`items.${index}.description`}
              label="Description (Optional)"
              placeholder="Describe this ability..."
            />
          </SortableListRow>
        );
      })}
    </SortableListForm>
  );
};
