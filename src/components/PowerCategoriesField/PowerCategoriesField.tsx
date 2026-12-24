import React from "react";
import { Control, useFieldArray, UseFormRegister } from "react-hook-form";

import { Button } from "@mds/ui";
import Input from "../Input/Input";
import Label from "../Label/Label";
import TextEditor from "../TextEditor/TextEditor";
import {
  ITEM_NAME_MAX_LENGTH,
  MAX_CATEGORIES,
  PowerSystemFormData,
} from "../../types/powerSystemForm";
import { newDraftKey } from "../../utils/draftKey";
import "./PowerCategoriesField.scss";

interface PowerCategoriesFieldProps {
  control: Control<PowerSystemFormData>;
  register: UseFormRegister<PowerSystemFormData>;
  powerLabel: string; // What the power system calls a power, plural ("Spells")
}

/**
 * Edits a power system's categories (5e: the schools of magic): a name and
 * a rich text description each. Part of the power system form.
 */
export const PowerCategoriesField: React.FC<PowerCategoriesFieldProps> = ({ control, register, powerLabel }) => {
  const { fields, append, remove } = useFieldArray({ control, name: "categories", keyName: "fieldKey" });

  return (
    <div className="power-categories-field">
      <Label description={`Categories ${powerLabel.toLowerCase()} belong to, such as the schools of magic.`}>
        Categories
      </Label>
      {fields.map((field, index) => (
        <div key={field.fieldKey} className="power-categories-field__item">
          <div className="power-categories-field__header">
            <Input
              type="text"
              label="Name"
              maxLength={ITEM_NAME_MAX_LENGTH}
              {...register(`categories.${index}.name`)}
            />
            <Button type="button" variant="danger" size="s" onClick={() => remove(index)}>
              Remove
            </Button>
          </div>
          <TextEditor
            control={control}
            name={`categories.${index}.description`}
            label="Description"
            defaultValue={field.description}
          />
        </div>
      ))}
      <Button
        type="button"
        variant="secondary"
        size="s"
        disabled={fields.length >= MAX_CATEGORIES}
        onClick={() => append({ key: newDraftKey(), name: "", description: "" })}
      >
        + Add Category
      </Button>
    </div>
  );
};
