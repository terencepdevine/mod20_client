import React from "react";
import { Controller, useFieldArray } from "react-hook-form";
import { AbilityType, SystemListItemType } from "@mod20/types";
import { Button } from "@mds/ui";

import { EquipmentPicker } from "../EquipmentPicker";
import FormRow from "../FormRow/FormRow";
import Input from "../Input/Input";
import Label from "../Label/Label";
import Select from "../Select/Select";
import { MAX_CRAFT, MAX_UTILIZE, UTILIZE_TEXT_MAX_LENGTH } from "../../utils/equipmentUtils";
import { EquipmentItemsProps, EquipmentSectionProps, listOptions } from "./AdminEquipmentForm.types";

interface ToolSectionProps extends EquipmentSectionProps, EquipmentItemsProps {
  proficiencies: SystemListItemType[];
  abilities: AbilityType[];
}

// What a tool can craft: any item but a pack
const CRAFTABLE = ["weapon", "armor", "tool", "gear"] as const;

/**
 * A tool's proficiency (so owning the tool and being proficient line up),
 * the ability its checks use, what it can be used for and what it can craft
 */
export const ToolSection: React.FC<ToolSectionProps> = ({ form, items, proficiencies, abilities }) => {
  const {
    control,
    register,
    formState: { errors },
  } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "tool.utilize" });
  const toolErrors = errors.tool;
  const itemName = (id: string) => items.find((item) => item.id === id)?.name ?? "Unknown item";

  return (
    <div className="admin-equipment-form__section">
      <h3 className="heading-xs">Tool</h3>
      <FormRow>
        <Select
          id="tool-proficiency"
          label="Proficiency"
          placeholder="Choose a tool proficiency"
          options={listOptions(proficiencies)}
          {...register("tool.proficiency", { required: "Choose the tool's proficiency" })}
        />
        <Select
          id="tool-ability"
          label="Ability"
          placeholder="Choose an ability"
          options={abilities.map((ability) => ({ value: ability.id, label: ability.name }))}
          {...register("tool.ability", { required: "Choose the ability the tool's checks use" })}
        />
      </FormRow>

      <div className="admin-equipment-form__rows">
        <Label description="Things the tool can be used for, with a DC when they have one.">Utilize</Label>
        {fields.map((field, index) => (
          <div key={field.id} className="admin-equipment-form__row">
            <div className="admin-equipment-form__row-fields">
              <Input
                type="text"
                label="Use"
                placeholder="Pick a lock"
                maxLength={UTILIZE_TEXT_MAX_LENGTH}
                error={!!toolErrors?.utilize?.[index]?.text}
                {...register(`tool.utilize.${index}.text`, {
                  validate: (value) => value.trim().length > 0 || "A use needs text",
                })}
              />
              <Input
                type="number"
                label="DC"
                description="Empty for none"
                min={1}
                max={30}
                error={!!toolErrors?.utilize?.[index]?.dc}
                {...register(`tool.utilize.${index}.dc`, {
                  validate: (value) =>
                    !value.trim() ||
                    (Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= 30) ||
                    "A DC is a whole number from 1 to 30",
                })}
              />
            </div>
            {[toolErrors?.utilize?.[index]?.text, toolErrors?.utilize?.[index]?.dc]
              .filter(Boolean)
              .slice(0, 1)
              .map((error) => (
                <span key="error" className="admin-equipment-form__error">
                  {error?.message}
                </span>
              ))}
            <Button type="button" variant="tertiary" size="s" onClick={() => remove(index)}>
              Remove use
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="tertiary"
          size="s"
          onClick={() => append({ text: "", dc: "" })}
          disabled={fields.length >= MAX_UTILIZE}
        >
          + Add Use
        </Button>
      </div>

      <Controller
        control={control}
        name="tool.craft"
        render={({ field }) => (
          <div className="admin-equipment-form__rows">
            <Label description="Items the tool can make.">Craft</Label>
            {field.value.length > 0 && (
              <ul className="admin-equipment-form__picked">
                {field.value.map((id) => (
                  <li key={id} className="admin-equipment-form__picked-item text-s">
                    {itemName(id)}
                    <Button
                      type="button"
                      variant="tertiary"
                      size="s"
                      onClick={() => field.onChange(field.value.filter((other) => other !== id))}
                    >
                      Remove
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            {field.value.length < MAX_CRAFT && (
              <EquipmentPicker
                items={items}
                excludeIds={field.value}
                kinds={CRAFTABLE}
                placeholder="Find an item to craft"
                onPick={(item) => field.onChange([...field.value, item.id])}
              />
            )}
          </div>
        )}
      />
      {[toolErrors?.proficiency, toolErrors?.ability].filter(Boolean).map((error, index) => (
        <span key={index} className="admin-equipment-form__error">
          {error?.message}
        </span>
      ))}
    </div>
  );
};
