import React from "react";
import { useWatch } from "react-hook-form";
import { SystemListItemType } from "@mod20/types";

import Checkbox from "../Checkbox/Checkbox";
import FormRow from "../FormRow/FormRow";
import Input from "../Input/Input";
import Select from "../Select/Select";
import { EquipmentSectionProps, listOptions } from "./AdminEquipmentForm.types";

interface ArmorSectionProps extends EquipmentSectionProps {
  categories: SystemListItemType[];
}

const wholeNumber = (min: number, max: number, label: string) => (value: string) =>
  !value.trim() ||
  (Number.isInteger(Number(value)) && Number(value) >= min && Number(value) <= max) ||
  `${label} is a whole number from ${min} to ${max}`;

/**
 * Armor's category and Armor Class: a base (plus Dexterity, up to a maximum)
 * for body armor, or a bonus for a shield; its Strength requirement and
 * Stealth disadvantage
 */
export const ArmorSection: React.FC<ArmorSectionProps> = ({ form, categories }) => {
  const {
    control,
    register,
    formState: { errors },
  } = form;
  const [isBonus, addDex] = useWatch({ control, name: ["armor.isBonus", "armor.addDex"] });
  const armorErrors = errors.armor;

  return (
    <div className="admin-equipment-form__section">
      <h3 className="heading-xs">Armor</h3>
      <Select
        id="armor-category"
        label="Category"
        placeholder="Choose a category"
        options={listOptions(categories)}
        {...register("armor.category", { required: "Choose a category" })}
      />
      <FormRow>
        <Input
          type="number"
          label={isBonus ? "Armor Class Bonus" : "Base Armor Class"}
          placeholder={isBonus ? "2" : "11"}
          min={0}
          max={30}
          error={!!armorErrors?.base}
          {...register("armor.base", {
            required: "Armor needs an Armor Class",
            validate: wholeNumber(0, 30, "Armor Class"),
          })}
        />
        <Input
          type="number"
          label="Strength Requirement"
          description="Empty for none"
          min={1}
          max={30}
          error={!!armorErrors?.strengthRequirement}
          {...register("armor.strengthRequirement", { validate: wholeNumber(1, 30, "A Strength requirement") })}
        />
      </FormRow>
      <Checkbox
        id="armor-is-bonus"
        label="Adds to Armor Class as a bonus (a shield)"
        {...register("armor.isBonus")}
      />
      {!isBonus && (
        <FormRow>
          <Checkbox id="armor-add-dex" label="Adds the Dexterity modifier" {...register("armor.addDex")} />
          {addDex && (
            <Input
              type="number"
              label="Dexterity Maximum"
              description="Empty for no maximum"
              min={0}
              max={10}
              error={!!armorErrors?.dexMax}
              {...register("armor.dexMax", { validate: wholeNumber(0, 10, "A Dexterity maximum") })}
            />
          )}
        </FormRow>
      )}
      <Checkbox
        id="armor-stealth"
        label="Disadvantage on Dexterity (Stealth) checks"
        {...register("armor.stealthDisadvantage")}
      />
      {[armorErrors?.category, armorErrors?.base, armorErrors?.strengthRequirement, armorErrors?.dexMax]
        .filter(Boolean)
        .map((error, index) => (
          <span key={index} className="admin-equipment-form__error">
            {error?.message}
          </span>
        ))}
    </div>
  );
};
