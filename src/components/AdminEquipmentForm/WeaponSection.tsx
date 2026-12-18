import React from "react";
import { useFieldArray, useWatch } from "react-hook-form";
import { SystemListItemType } from "@mod20/types";
import { Button } from "@mds/ui";

import FormRow from "../FormRow/FormRow";
import Input from "../Input/Input";
import Label from "../Label/Label";
import Select from "../Select/Select";
import {
  emptyWeaponProperty,
  weaponPropertyRowDetails,
} from "../../types/equipmentForm";
import { isDamage, isDice, MAX_WEAPON_PROPERTIES, WEAPON_KIND_OPTIONS } from "../../utils/equipmentUtils";
import { EquipmentItemsProps, EquipmentSectionProps, listOptions } from "./AdminEquipmentForm.types";

interface WeaponSectionProps extends EquipmentSectionProps, EquipmentItemsProps {
  categories: SystemListItemType[];
  properties: SystemListItemType[];
  masteries: SystemListItemType[];
  damageTypes: SystemListItemType[];
  distanceUnit: string;
}

/**
 * A weapon's category, melee or ranged, damage, properties and mastery.
 * Properties that take details show them: a range for Ammunition and
 * Thrown, the ammunition for Ammunition, two-handed dice for Versatile.
 */
export const WeaponSection: React.FC<WeaponSectionProps> = ({
  form,
  items,
  categories,
  properties,
  masteries,
  damageTypes,
  distanceUnit,
}) => {
  const {
    control,
    register,
    getValues,
    formState: { errors },
  } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "weapon.properties" });
  const rows = useWatch({ control, name: "weapon.properties" });
  const weaponErrors = errors.weapon;

  const propertySlug = (id: string) => properties.find((property) => property.id === id)?.slug;
  const ammunitionOptions = [
    { value: "", label: "No ammunition" },
    ...items.filter((item) => item.type === "gear").map((item) => ({ value: item.id, label: item.name })),
  ];

  // A property is listed once per weapon
  const validateProperty = (index: number) => (value: string) => {
    if (!value) return "Choose a property";
    const clash = getValues("weapon.properties").some(
      (row, other) => other !== index && row.property === value,
    );
    return !clash || "The weapon already has this property";
  };

  return (
    <div className="admin-equipment-form__section">
      <h3 className="heading-xs">Weapon</h3>
      <FormRow>
        <Select
          id="weapon-category"
          label="Category"
          placeholder="Choose a category"
          options={listOptions(categories)}
          {...register("weapon.category", { required: "Choose a category" })}
        />
        <Select id="weapon-kind" label="Attack" options={WEAPON_KIND_OPTIONS} {...register("weapon.kind")} />
      </FormRow>
      <FormRow>
        <Input
          type="text"
          label="Damage"
          placeholder="1d8"
          error={!!weaponErrors?.damageDice}
          {...register("weapon.damageDice", {
            validate: (value) => isDamage(value) || "Damage is dice such as 1d8, or a number such as 1",
          })}
        />
        <Select
          id="weapon-damage-type"
          label="Damage Type"
          placeholder="Choose a damage type"
          options={listOptions(damageTypes)}
          {...register("weapon.damageType", { required: "Choose a damage type" })}
        />
      </FormRow>

      <div className="admin-equipment-form__rows">
        <Label description="Ammunition and Thrown take a range, Ammunition what it fires, Versatile its two-handed damage.">
          Properties
        </Label>
        {fields.map((field, index) => {
          const row = rows?.[index] ?? field;
          const details = weaponPropertyRowDetails(row, propertySlug(row.property));
          const rowErrors = weaponErrors?.properties?.[index];
          return (
            <div key={field.id} className="admin-equipment-form__row">
              <div className="admin-equipment-form__row-fields">
                <Select
                  id={`weapon-property-${field.id}`}
                  label="Property"
                  placeholder="Choose a property"
                  options={listOptions(properties)}
                  {...register(`weapon.properties.${index}.property`, { validate: validateProperty(index) })}
                />
                {details.includes("range") && (
                  <>
                    <Input
                      type="number"
                      label={`Range (${distanceUnit})`}
                      placeholder="80"
                      min={1}
                      error={!!rowErrors?.rangeNormal}
                      {...register(`weapon.properties.${index}.rangeNormal`, {
                        validate: (value, values) => {
                          const long = values.weapon.properties[index]?.rangeLong ?? "";
                          if (!value.trim()) return !long.trim() || "A range needs a normal range too";
                          return (
                            (Number.isInteger(Number(value)) && Number(value) >= 1) ||
                            "A range is a whole number of 1 or more"
                          );
                        },
                      })}
                    />
                    <Input
                      type="number"
                      label={`Long Range (${distanceUnit})`}
                      placeholder="320"
                      min={1}
                      error={!!rowErrors?.rangeLong}
                      {...register(`weapon.properties.${index}.rangeLong`, {
                        validate: (value, values) => {
                          const normal = values.weapon.properties[index]?.rangeNormal ?? "";
                          if (!normal.trim() && !value.trim()) return true;
                          return (
                            Number(value) >= Number(normal) ||
                            "The long range is at least the normal range"
                          );
                        },
                      })}
                    />
                  </>
                )}
                {details.includes("versatileDice") && (
                  <Input
                    type="text"
                    label="Two-Handed Damage"
                    placeholder="1d10"
                    error={!!rowErrors?.versatileDice}
                    {...register(`weapon.properties.${index}.versatileDice`, {
                      validate: (value) => !value.trim() || isDice(value) || "Two-handed damage is dice such as 1d10",
                    })}
                  />
                )}
                {details.includes("ammunition") && (
                  <Select
                    id={`weapon-ammunition-${field.id}`}
                    label="Ammunition"
                    options={ammunitionOptions}
                    {...register(`weapon.properties.${index}.ammunition`)}
                  />
                )}
              </div>
              {[rowErrors?.property, rowErrors?.rangeNormal, rowErrors?.rangeLong, rowErrors?.versatileDice]
                .filter(Boolean)
                .slice(0, 1)
                .map((error) => (
                  <span key="error" className="admin-equipment-form__error">
                    {error?.message}
                  </span>
                ))}
              <Button type="button" variant="tertiary" size="s" onClick={() => remove(index)}>
                Remove property
              </Button>
            </div>
          );
        })}
        <Button
          type="button"
          variant="tertiary"
          size="s"
          onClick={() => append(emptyWeaponProperty())}
          disabled={fields.length >= MAX_WEAPON_PROPERTIES}
        >
          + Add Property
        </Button>
      </div>

      <Select
        id="weapon-mastery"
        label="Mastery"
        options={[{ value: "", label: "No mastery" }, ...listOptions(masteries)]}
        {...register("weapon.mastery")}
      />
      {[weaponErrors?.category, weaponErrors?.damageDice, weaponErrors?.damageType]
        .filter(Boolean)
        .map((error, index) => (
          <span key={index} className="admin-equipment-form__error">
            {error?.message}
          </span>
        ))}
    </div>
  );
};
