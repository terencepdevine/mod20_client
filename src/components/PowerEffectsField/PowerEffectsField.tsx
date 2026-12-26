import React from "react";
import { Control, Controller, UseFormRegister, useFieldArray, useWatch } from "react-hook-form";
import { SystemListItemType } from "@mod20/types";

import { Button } from "@mds/ui";
import Checkbox from "../Checkbox/Checkbox";
import { CheckboxGroup } from "../CheckboxGroup/CheckboxGroup";
import Input from "../Input/Input";
import Label from "../Label/Label";
import Select from "../Select/Select";
import { newEffect, POWER_EFFECTS_MAX, PowerFormData } from "../../types/powerForm";
import "./PowerEffectsField.scss";

interface PowerEffectsFieldProps {
  control: Control<PowerFormData>;
  register: UseFormRegister<PowerFormData>;
  tier: number;
  tierLabel: string; // The power system's word for tier: "Level"
  castingAbility: string; // "Spellcasting Ability"
  damageTypes: SystemListItemType[];
}

const KIND_OPTIONS = [
  { value: "damage", label: "Damage" },
  { value: "healing", label: "Healing" },
];

/** A tier 0 effect's dice at character levels (Fire Bolt: 2d10 at 5, 3d10 at 11, 4d10 at 17) */
const AtLevels: React.FC<{ control: Control<PowerFormData>; register: UseFormRegister<PowerFormData>; index: number }> = ({
  control,
  register,
  index,
}) => {
  const { fields, append, remove } = useFieldArray({ control, name: `effects.${index}.atLevels` });
  return (
    <div className="power-effects-field__levels">
      <Label description="The dice from a character level on.">At Levels</Label>
      {fields.map((field, stepIndex) => (
        <div key={field.id} className="power-effects-field__row">
          <Input type="number" label="Level" min={2} {...register(`effects.${index}.atLevels.${stepIndex}.level`)} />
          <Input type="text" label="Dice" placeholder="2d10" {...register(`effects.${index}.atLevels.${stepIndex}.dice`)} />
          <Button type="button" variant="tertiary" size="s" onClick={() => remove(stepIndex)}>
            Remove
          </Button>
        </div>
      ))}
      <Button type="button" variant="tertiary" size="s" onClick={() => append({ level: "", dice: "" })}>
        + Add Level
      </Button>
    </div>
  );
};

/**
 * A power's damage and healing, at most 6: dice or a flat number, the
 * caster's ability modifier, the damage types (more than one: the caster
 * picks), and the scaling that fits the tier: dice per higher tier (tier 1
 * and up, Fireball +1d6) or dice at character levels (tier 0, Fire Bolt)
 */
export const PowerEffectsField: React.FC<PowerEffectsFieldProps> = ({
  control,
  register,
  tier,
  tierLabel,
  castingAbility,
  damageTypes,
}) => {
  const { fields, append, remove } = useFieldArray({ control, name: "effects" });
  const effects = useWatch({ control, name: "effects" });

  return (
    <div className="power-effects-field">
      <Label description="What the power deals or heals; more than one damage type lets the caster pick one. The tier text covers anything else.">
        Damage and Healing
      </Label>
      {fields.map((field, index) => {
        const isDamage = effects?.[index]?.kind !== "healing";
        return (
          <div key={field.id} className="power-effects-field__effect">
            <div className="power-effects-field__row">
              <Select id={`power-effect-${index}-kind`} label="Kind" options={KIND_OPTIONS} {...register(`effects.${index}.kind`)} />
              <Input type="text" label="Dice" placeholder="8d6 or 5" {...register(`effects.${index}.dice`)} />
              {tier > 0 && (
                <Input
                  type="text"
                  label={`Per Higher ${tierLabel}`}
                  placeholder="1d6"
                  {...register(`effects.${index}.perHigherTier`)}
                />
              )}
              <Checkbox
                id={`power-effect-${index}-ability`}
                label={`Adds the ${castingAbility.toLowerCase()} modifier`}
                {...register(`effects.${index}.addAbility`)}
              />
              <Button type="button" variant="tertiary" size="s" onClick={() => remove(index)}>
                Remove
              </Button>
            </div>
            {isDamage && (
              <Controller
                control={control}
                name={`effects.${index}.damageTypes`}
                render={({ field: typesField }) => (
                  <CheckboxGroup
                    id={`power-effect-${index}-damage-types`}
                    options={damageTypes.map((item) => ({ value: item.id, label: item.name }))}
                    value={typesField.value}
                    onChange={typesField.onChange}
                  />
                )}
              />
            )}
            {tier === 0 && <AtLevels control={control} register={register} index={index} />}
          </div>
        );
      })}
      {fields.length < POWER_EFFECTS_MAX && (
        <Button type="button" variant="tertiary" size="s" onClick={() => append(newEffect())}>
          + Add Damage or Healing
        </Button>
      )}
    </div>
  );
};
