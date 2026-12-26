import React from "react";
import { useWatch } from "react-hook-form";
import { AbilityType, SkillType, SystemListItemType } from "@mod20/types";

import Checkbox from "../Checkbox/Checkbox";
import FormRow from "../FormRow/FormRow";
import Input from "../Input/Input";
import Select from "../Select/Select";
import { useLabel } from "../../hooks/useLabel";
import { EquipmentSectionProps, listOptions } from "./AdminEquipmentForm.types";

interface ArmorSectionProps extends EquipmentSectionProps {
  categories: SystemListItemType[];
  abilities: AbilityType[]; // The system's: what adds to Armor Class, what a requirement needs
  skills: SkillType[]; // The system's: a skill the armor hinders
}

const wholeNumber = (min: number, max: number, label: string) => (value: string) =>
  !value.trim() ||
  (Number.isInteger(Number(value)) && Number(value) >= min && Number(value) <= max) ||
  `${label} is a whole number from ${min} to ${max}`;

/**
 * Armor's category and Armor Class: a base (plus an ability's modifier, up
 * to a maximum) for body armor, or a bonus for a shield; an ability score it
 * needs; and a skill its wearer has Disadvantage on. Abilities and skills
 * are the system's own.
 */
export const ArmorSection: React.FC<ArmorSectionProps> = ({ form, categories, abilities, skills }) => {
  const {
    control,
    register,
    formState: { errors },
  } = form;
  const label = useLabel();
  const armorClass = label("armorClass");
  const [isBonus, ability, requirementAbility] = useWatch({
    control,
    name: ["armor.isBonus", "armor.ability", "armor.requirementAbility"],
  });
  const armorErrors = errors.armor;
  const abilityOptions = abilities.map((entry) => ({ value: entry.id, label: entry.name }));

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
      <Input
        type="number"
        label={isBonus ? `${armorClass} Bonus` : `Base ${armorClass}`}
        placeholder={isBonus ? "2" : "11"}
        min={0}
        max={30}
        error={!!armorErrors?.base}
        {...register("armor.base", {
          required: `Armor needs ${armorClass === "Armor Class" ? "an Armor Class" : `a ${armorClass}`}`,
          validate: wholeNumber(0, 30, armorClass),
        })}
      />
      <Checkbox
        id="armor-is-bonus"
        label={`Adds to ${armorClass} as a bonus (a shield)`}
        {...register("armor.isBonus")}
      />
      {!isBonus && (
        <FormRow>
          <Select
            id="armor-ability"
            label="Adds the Modifier of"
            options={[{ value: "", label: "No ability" }, ...abilityOptions]}
            {...register("armor.ability")}
          />
          {ability && (
            <Input
              type="number"
              label="Maximum"
              description="Empty for no maximum"
              min={0}
              max={10}
              error={!!armorErrors?.abilityMax}
              {...register("armor.abilityMax", { validate: wholeNumber(0, 10, "A maximum") })}
            />
          )}
        </FormRow>
      )}
      <FormRow>
        <Select
          id="armor-requirement-ability"
          label="Requirement"
          options={[{ value: "", label: "None" }, ...abilityOptions]}
          {...register("armor.requirementAbility")}
        />
        {requirementAbility && (
          <Input
            type="number"
            label="Score Needed"
            min={1}
            max={30}
            error={!!armorErrors?.requirementScore}
            {...register("armor.requirementScore", {
              required: "A requirement needs a score",
              validate: wholeNumber(1, 30, "A required score"),
            })}
          />
        )}
      </FormRow>
      <Select
        id="armor-disadvantage-skill"
        label="Disadvantage on"
        options={[{ value: "", label: "No skill" }, ...skills.map((skill) => ({ value: skill.id, label: skill.name }))]}
        {...register("armor.disadvantageSkill")}
      />
      {[armorErrors?.category, armorErrors?.base, armorErrors?.abilityMax, armorErrors?.requirementScore]
        .filter(Boolean)
        .map((error, index) => (
          <span key={index} className="admin-equipment-form__error">
            {error?.message}
          </span>
        ))}
    </div>
  );
};
