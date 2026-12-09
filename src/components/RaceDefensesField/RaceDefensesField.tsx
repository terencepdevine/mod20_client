import React from "react";
import { Control, UseFormRegister, useFieldArray, useFormState, useWatch } from "react-hook-form";
import { SystemListItemType } from "@mod20/types";

import Button from "../Button/Button";
import Input from "../Input/Input";
import Label from "../Label/Label";
import Select from "../Select/Select";
import { RaceDefenseFormData, RaceFormData } from "../../types/adminTypes";
import "./RaceDefensesField.scss";

interface RaceDefensesFieldProps {
  control: Control<RaceFormData>;
  register: UseFormRegister<RaceFormData>;
  name: "damageDefenses" | "conditionDefenses";
  label: string; // e.g. "Damage Defenses"
  description: string;
  itemLabel: string; // e.g. "Damage type"
  items: SystemListItemType[]; // The system list the items come from
  // The lists of this group, with row labels, in display order
  listLabels: Partial<Record<RaceDefenseFormData["list"], string>>;
  emptyHint: string; // Shown when the system list has no items
}

/**
 * Edits one group of a race's defenses (damage or conditions): each row picks
 * an item from the system's list (each at most once in the group), the list it
 * goes in (resistance, immunity, ...) and an optional note.
 */
export const RaceDefensesField: React.FC<RaceDefensesFieldProps> = ({
  control,
  register,
  name,
  label,
  description,
  itemLabel,
  items,
  listLabels,
  emptyHint,
}) => {
  const { fields, append, remove } = useFieldArray({ control, name });
  const rows = useWatch({ control, name }) ?? [];
  const { errors } = useFormState({ control, name });

  const usedItemIds = rows.map((row) => row.item).filter(Boolean);
  const canAddMore = usedItemIds.length < items.length;
  const listOptions = Object.entries(listLabels).map(([value, optionLabel]) => ({
    value,
    label: optionLabel as string,
  }));
  const firstList = listOptions[0].value as RaceDefenseFormData["list"];

  return (
    <div className="race-defenses-field">
      <Label description={description}>{label}</Label>

      {fields.map((field, index) => {
        const rowErrors = errors[name]?.[index];
        const itemOptions = items
          .filter((item) => item.id === rows[index]?.item || !usedItemIds.includes(item.id))
          .map((item) => ({ value: item.id, label: item.name }));

        return (
          <div key={field.id} className="race-defenses-field__row">
            <div className="race-defenses-field__inputs">
              <Select
                label={itemLabel}
                placeholder={`Select a ${itemLabel.toLowerCase()}...`}
                options={itemOptions}
                {...register(`${name}.${index}.item`, {
                  required: `Pick a ${itemLabel.toLowerCase()}`,
                })}
              />
              <Select label="Defense" options={listOptions} {...register(`${name}.${index}.list`)} />
              <Input
                type="text"
                label="Note (Optional)"
                placeholder="For example: from nonmagical attacks"
                maxLength={200}
                {...register(`${name}.${index}.note`)}
              />
            </div>
            {rowErrors?.item?.message && (
              <span className="race-defenses-field__error">{rowErrors.item.message}</span>
            )}
            <Button type="button" variant="danger" size="sm" onClick={() => remove(index)}>
              Remove
            </Button>
          </div>
        );
      })}

      {items.length === 0 ? (
        <p className="race-defenses-field__hint">{emptyHint}</p>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => append({ item: "", list: firstList, note: "" })}
          disabled={!canAddMore}
        >
          + Add {itemLabel}
        </Button>
      )}
    </div>
  );
};
