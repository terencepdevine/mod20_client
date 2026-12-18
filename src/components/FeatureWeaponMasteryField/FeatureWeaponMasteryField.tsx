import React from "react";
import { AbilityType, RoleColumn, SystemListItemType, WeaponKind } from "@mod20/types";

import Checkbox from "../Checkbox/Checkbox";
import { CheckboxGroup } from "../CheckboxGroup";
import Label from "../Label/Label";
import Select from "../Select/Select";
import { ScalingAmountField } from "../ScalingAmountField";
import {
  EMPTY_FEATURE_WEAPON_MASTERY,
  FeatureWeaponMasteryFormData,
} from "../../types/adminTypes";
import "./FeatureWeaponMasteryField.scss";

interface FeatureWeaponMasteryFieldProps {
  id: string; // Unique prefix for input ids
  value: FeatureWeaponMasteryFormData | null; // null: none
  onChange: (weaponMastery: FeatureWeaponMasteryFormData | null) => void;
  abilities: AbilityType[];
  columns: RoleColumn[];
  weaponCategories: SystemListItemType[];
}

const KIND_OPTIONS: Array<{ value: "" | WeaponKind; label: string }> = [
  { value: "", label: "Melee and ranged" },
  { value: "melee", label: "Melee only" },
  { value: "ranged", label: "Ranged only" },
];

/**
 * Edits the Weapon Mastery a feature grants: how many kinds of weapons (a
 * scaling amount, such as a Weapon Mastery column), from which weapon
 * categories, and optionally only melee or only ranged ones
 */
export const FeatureWeaponMasteryField: React.FC<FeatureWeaponMasteryFieldProps> = ({
  id,
  value,
  onChange,
  abilities,
  columns,
  weaponCategories,
}) => {
  const update = (changes: Partial<FeatureWeaponMasteryFormData>) =>
    value && onChange({ ...value, ...changes });

  return (
    <div className="feature-weapon-mastery-field">
      <Label description="The mastery properties of a number of kinds of weapons, chosen by the player (2024 Fighter, Barbarian).">
        Weapon Mastery
      </Label>
      <Checkbox
        id={`${id}-enabled`}
        label="Grants Weapon Mastery"
        checked={value !== null}
        onChange={(event) => onChange(event.target.checked ? EMPTY_FEATURE_WEAPON_MASTERY : null)}
      />
      {value && (
        <div className="feature-weapon-mastery-field__block">
          <div className="feature-weapon-mastery-field__row">
            <ScalingAmountField
              id={`${id}-count`}
              label="Kinds of weapons"
              value={value.count}
              onChange={(count) => update({ count })}
              abilities={abilities}
              columns={columns}
            />
            <Select
              id={`${id}-kind`}
              label="Weapons"
              options={KIND_OPTIONS}
              value={value.kind}
              onChange={(event) => update({ kind: event.target.value as "" | WeaponKind })}
            />
          </div>
          <Label>Weapon Categories</Label>
          <CheckboxGroup
            id={`${id}-categories`}
            options={weaponCategories.map((category) => ({ value: category.id, label: category.name }))}
            value={value.categories}
            onChange={(categories) => update({ categories })}
          />
        </div>
      )}
    </div>
  );
};
