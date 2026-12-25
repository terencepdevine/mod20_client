import React, { useState } from "react";
import { Control, Controller, useWatch } from "react-hook-form";
import { SystemListItemType } from "@mod20/types";

import { Button } from "@mds/ui";
import { CheckboxGroup } from "../CheckboxGroup/CheckboxGroup";
import Input from "../Input/Input";
import Label from "../Label/Label";
import Select from "../Select/Select";
import { ProficiencyGrantsField } from "../ProficiencyGrantsField";
import type { ProficiencySources } from "../../hooks/useProficiencySources";
import { EMPTY_RACE_SENSE, RaceFormData } from "../../types/adminTypes";
import { validateProficiencyGrants } from "../../utils/proficiencyUtils";
import "./LineageOptionEffects.scss";

interface LineageOptionEffectsProps {
  control: Control<RaceFormData>;
  lineageIndex: number;
  optionIndex: number;
  damageTypes: SystemListItemType[];
  senseTypes: SystemListItemType[];
  movementTypes: SystemListItemType[];
  proficiencySources: ProficiencySources;
}

const listOptions = (items: SystemListItemType[], placeholder: string) => [
  { value: "", label: placeholder },
  ...items.map((item) => ({ value: item.id, label: item.name })),
];

/**
 * A lineage option's mechanics: the damage it resists (Black Dragonborn:
 * Acid), its senses and movement, which replace the race's own of the same
 * type (Drow: Darkvision 120 ft; Wood Elf: Walk 35), and the proficiencies
 * it grants. Collapsed while the option has none.
 */
export const LineageOptionEffects: React.FC<LineageOptionEffectsProps> = ({
  control,
  lineageIndex,
  optionIndex,
  damageTypes,
  senseTypes,
  movementTypes,
  proficiencySources,
}) => {
  const name = `lineages.${lineageIndex}.options.${optionIndex}` as const;
  const [resistances, senses, movement, proficiencies] = useWatch({
    control,
    name: [`${name}.resistances`, `${name}.senses`, `${name}.movement`, `${name}.proficiencies`],
  });
  const count = (resistances?.length ?? 0) + (senses?.length ?? 0) + (movement?.length ?? 0) + (proficiencies?.length ?? 0);
  // Open from the start only when the option already has some
  const [open, setOpen] = useState(count > 0);
  const id = `lineage-${lineageIndex}-option-${optionIndex}`;

  return (
    <details className="lineage-option-effects" open={open} onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="lineage-option-effects__summary text-s--bold">Mechanics{count > 0 ? ` (${count})` : ""}</summary>
      <div className="lineage-option-effects__body">
        <Controller
          control={control}
          name={`${name}.resistances`}
          render={({ field }) => (
            <div className="lineage-option-effects__group">
              <Label description="Damage the option resists, such as Acid for Black Dragonborn.">Resistances</Label>
              <CheckboxGroup
                id={`${id}-resistances`}
                options={damageTypes.map((item) => ({ value: item.id, label: item.name }))}
                value={field.value}
                onChange={field.onChange}
              />
            </div>
          )}
        />

        <Controller
          control={control}
          name={`${name}.senses`}
          render={({ field }) => (
            <div className="lineage-option-effects__group">
              <Label description="Replaces the race's own sense of the same type (Drow: Darkvision 120 ft).">Senses</Label>
              {field.value.map((sense, index) => (
                <div key={index} className="lineage-option-effects__row">
                  <Select
                    aria-label={`Sense ${index + 1}`}
                    options={listOptions(senseTypes, "Select a sense...")}
                    value={sense.sense}
                    onChange={(event) =>
                      field.onChange(field.value.map((entry, i) => (i === index ? { ...entry, sense: event.target.value } : entry)))
                    }
                  />
                  <Input
                    type="number"
                    aria-label={`Sense ${index + 1} range`}
                    min={1}
                    value={sense.range}
                    onChange={(event) =>
                      field.onChange(field.value.map((entry, i) => (i === index ? { ...entry, range: Number(event.target.value) } : entry)))
                    }
                  />
                  <Button type="button" variant="tertiary" size="s" onClick={() => field.onChange(field.value.filter((_, i) => i !== index))}>
                    Remove
                  </Button>
                </div>
              ))}
              <Button type="button" variant="tertiary" size="s" onClick={() => field.onChange([...field.value, EMPTY_RACE_SENSE])}>
                + Add Sense
              </Button>
            </div>
          )}
        />

        <Controller
          control={control}
          name={`${name}.movement`}
          render={({ field }) => (
            <div className="lineage-option-effects__group">
              <Label description="Replaces the race's own speed of the same type (Wood Elf: Walk 35).">Movement</Label>
              {field.value.map((entry, index) => (
                <div key={index} className="lineage-option-effects__row">
                  <Select
                    aria-label={`Movement ${index + 1}`}
                    options={listOptions(movementTypes, "Select a movement...")}
                    value={entry.movementType}
                    onChange={(event) =>
                      field.onChange(field.value.map((row, i) => (i === index ? { ...row, movementType: event.target.value } : row)))
                    }
                  />
                  <Input
                    type="number"
                    aria-label={`Movement ${index + 1} speed`}
                    min={0}
                    value={entry.speed}
                    onChange={(event) =>
                      field.onChange(field.value.map((row, i) => (i === index ? { ...row, speed: event.target.value } : row)))
                    }
                  />
                  <Button type="button" variant="tertiary" size="s" onClick={() => field.onChange(field.value.filter((_, i) => i !== index))}>
                    Remove
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="tertiary"
                size="s"
                onClick={() => field.onChange([...field.value, { movementType: "", speed: "30" }])}
              >
                + Add Movement
              </Button>
            </div>
          )}
        />

        <Controller
          control={control}
          name={`${name}.proficiencies`}
          rules={{ validate: validateProficiencyGrants }}
          render={({ field }) => (
            <ProficiencyGrantsField id={`${id}-proficiencies`} value={field.value} onChange={field.onChange} sources={proficiencySources} />
          )}
        />
      </div>
    </details>
  );
};
