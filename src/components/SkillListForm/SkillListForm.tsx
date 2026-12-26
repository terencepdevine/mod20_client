import React, { useEffect } from "react";
import { useLabel } from "../../hooks/useLabel";
import { useFieldArray, useForm } from "react-hook-form";
import { AbilityType, SkillListInput, SkillType } from "@mod20/types";

import Input from "../Input/Input";
import Select from "../Select/Select";
import { SortableListForm } from "../SortableListForm";
import { SortableListRow } from "../SortableListRow";
import TextEditor from "../TextEditor/TextEditor";
import { hasText } from "../../utils/htmlUtils";
import { getAbilityAbbreviation } from "../../utils/formUtils";
import {
  LIST_NAME_MAX_LENGTH,
  validateListName,
} from "../../utils/listFormUtils";

interface SkillListFormValues {
  // skillId, not id: useFieldArray reserves `id` for its own row keys.
  // relatedAbility is an ability id, "" for none.
  items: Array<{
    skillId?: string;
    name: string;
    description: string;
    relatedAbility: string;
  }>;
}

interface SkillListFormProps {
  systemSlug: string;
  skills: SkillType[];
  // The system's saved abilities; a skill can relate to one of them
  abilities: AbilityType[];
  isSaving: boolean;
  onSave: (list: SkillListInput) => void;
}

const toFormValues = (skills: SkillType[]): SkillListFormValues => ({
  items: skills.map((skill) => ({
    skillId: skill.id,
    name: skill.name,
    description: skill.description ?? "",
    relatedAbility: skill.relatedAbility?.id ?? "",
  })),
});

const toInput = ({ items }: SkillListFormValues): SkillListInput => ({
  items: items.map(({ skillId, name, description, relatedAbility }) => ({
    id: skillId,
    name: name.trim(),
    description: hasText(description) ? description : undefined,
    relatedAbility: relatedAbility || null,
  })),
});

/**
 * Edits a system's skills as one ordered list
 */
export const SkillListForm: React.FC<SkillListFormProps> = ({
  systemSlug,
  skills,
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
    formState: { errors, isDirty },
  } = useForm<SkillListFormValues>({ defaultValues: toFormValues(skills) });

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "items",
  });

  // Reload after a save
  useEffect(() => {
    reset(toFormValues(skills));
  }, [skills, reset]);

  const abilityOptions = [
    { value: "", label: "None" },
    ...abilities.map((ability) => ({
      value: ability.id,
      label: `${ability.name} (${getAbilityAbbreviation(ability)})`,
    })),
  ];

  return (
    <SortableListForm
      systemSlug={systemSlug}
      title={label("skill", { plural: true })}
      description="The skills characters can be proficient in, such as Stealth. Race traits and roles grant them. Drag to reorder; abilities are edited on the Abilities page."
      emptyText="This system has no skills yet."
      rowKeys={fields.map((field) => field.id)}
      onMove={move}
      addLabel={`+ Add ${label("skill")}`}
      onAdd={() => append({ name: "", description: "", relatedAbility: "" })}
      isSaving={isSaving}
      isDirty={isDirty}
      onSubmit={handleSubmit((values) => onSave(toInput(values)))}
    >
      {fields.map((field, index) => {
        const nameError = errors.items?.[index]?.name;

        return (
          <SortableListRow
            key={field.id}
            rowKey={field.id}
            singular="skill"
            onRemove={() => remove(index)}
          >
            <Input
              type="text"
              label="Name"
              placeholder="Name this skill..."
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
            <Select
              id={`skill-ability-${field.id}`}
              label={`Related ${label("ability")} (Optional)`}
              options={abilityOptions}
              {...register(`items.${index}.relatedAbility`)}
            />
            <TextEditor
              control={control}
              name={`items.${index}.description`}
              label="Description (Optional)"
              placeholder="Describe this skill..."
            />
          </SortableListRow>
        );
      })}
    </SortableListForm>
  );
};
