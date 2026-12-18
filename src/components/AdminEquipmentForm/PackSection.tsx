import React from "react";
import { useFieldArray } from "react-hook-form";
import { Button } from "@mds/ui";

import { EquipmentPicker } from "../EquipmentPicker";
import Input from "../Input/Input";
import Label from "../Label/Label";
import { MAX_PACK_CONTENTS, MAX_PACK_QUANTITY } from "../../utils/equipmentUtils";
import { EquipmentItemsProps, EquipmentSectionProps } from "./AdminEquipmentForm.types";

// No packs inside packs
const PACKABLE = ["weapon", "armor", "tool", "gear"] as const;

/**
 * A pack's contents: items found by name, each with a quantity
 */
export const PackSection: React.FC<EquipmentSectionProps & EquipmentItemsProps> = ({ form, items }) => {
  const {
    control,
    register,
    formState: { errors },
  } = form;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "pack.contents",
    rules: { validate: (contents) => contents.length > 0 || "A pack needs at least one item" },
  });
  const packErrors = errors.pack?.contents;
  const itemName = (id: string) => items.find((item) => item.id === id)?.name ?? "Unknown item";

  return (
    <div className="admin-equipment-form__section">
      <h3 className="heading-xs">Pack</h3>
      <div className="admin-equipment-form__rows">
        <Label>Contents</Label>
        {fields.map((field, index) => (
          <div key={field.id} className="admin-equipment-form__pack-row">
            <span className="admin-equipment-form__pack-name text-m">{itemName(field.item)}</span>
            <Input
              type="number"
              label="Quantity"
              min={1}
              max={MAX_PACK_QUANTITY}
              error={!!packErrors?.[index]?.quantity}
              {...register(`pack.contents.${index}.quantity`, {
                validate: (value) =>
                  (Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= MAX_PACK_QUANTITY) ||
                  `A quantity is a whole number from 1 to ${MAX_PACK_QUANTITY}`,
              })}
            />
            <Button type="button" variant="tertiary" size="s" onClick={() => remove(index)}>
              Remove
            </Button>
            {packErrors?.[index]?.quantity && (
              <span className="admin-equipment-form__error">{packErrors[index]?.quantity?.message}</span>
            )}
          </div>
        ))}
        {fields.length < MAX_PACK_CONTENTS && (
          <EquipmentPicker
            items={items}
            excludeIds={fields.map((field) => field.item)}
            kinds={PACKABLE}
            placeholder="Find an item to add"
            onPick={(item) => append({ item: item.id, quantity: "1" })}
          />
        )}
        {packErrors?.root && <span className="admin-equipment-form__error">{packErrors.root.message}</span>}
      </div>
    </div>
  );
};
