import React from "react";
import {
  Control,
  Controller,
  FieldErrors,
  UseFormGetValues,
  UseFormRegister,
  UseFormSetValue,
  useFieldArray,
} from "react-hook-form";
import {
  DndContext,
  closestCenter,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

import { Button } from "@mds/ui";
import Input from "../Input/Input";
import Label from "../Label/Label";
import { SortableListRow } from "../SortableListRow";
import type { SystemFormData } from "../../types/adminTypes";
import {
  ABBREVIATION_MAX_LENGTH,
  CURRENCY_NAME_MAX_LENGTH,
  MAX_CURRENCIES,
} from "../../utils/currency";
import "./CurrenciesField.scss";

interface CurrenciesFieldProps {
  control: Control<SystemFormData>;
  register: UseFormRegister<SystemFormData>;
  setValue: UseFormSetValue<SystemFormData>;
  getValues: UseFormGetValues<SystemFormData>;
  errors: FieldErrors<SystemFormData>;
}

/**
 * Edits a system's currencies: a row per coin with its name, abbreviation
 * and value in the smallest coin (5e: CP 1 ... PP 1000), reordered by
 * dragging, and which one prices are shown in. The API checks the rest
 * (unique names, the smallest worth 1).
 */
export const CurrenciesField: React.FC<CurrenciesFieldProps> = ({
  control,
  register,
  setValue,
  getValues,
  errors,
}) => {
  // keyName: the rows keep their own `id` (the currency id the API keeps)
  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "gameplay.currencies",
    keyName: "key",
  });
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const keys = fields.map((field) => field.key);
  const rowErrors = errors.gameplay?.currencies;

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    move(keys.indexOf(String(active.id)), keys.indexOf(String(over.id)));
  };

  // Exactly one display currency: picking one unpicks the others
  const pickDisplay = (index: number) =>
    getValues("gameplay.currencies")?.forEach((_, other) =>
      setValue(`gameplay.currencies.${other}.display`, other === index, { shouldDirty: true }),
    );

  return (
    <div className="currencies-field">
      <Label description="Coins, valued in the smallest one (it is worth 1). Prices are shown in the display currency.">
        Currencies
      </Label>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={keys} strategy={verticalListSortingStrategy}>
          <div className="currencies-field__rows">
            {fields.map((field, index) => (
              <SortableListRow
                key={field.key}
                rowKey={field.key}
                singular="currency"
                onRemove={() => remove(index)}
              >
                <div className="currencies-field__inputs">
                  <Input
                    type="text"
                    label="Name"
                    placeholder="Gold Piece"
                    maxLength={CURRENCY_NAME_MAX_LENGTH}
                    error={!!rowErrors?.[index]?.name}
                    {...register(`gameplay.currencies.${index}.name`, {
                      validate: (name) => name.trim().length > 0 || "A currency needs a name",
                    })}
                  />
                  <Input
                    type="text"
                    label="Abbreviation"
                    placeholder="GP"
                    maxLength={ABBREVIATION_MAX_LENGTH}
                    error={!!rowErrors?.[index]?.abbreviation}
                    {...register(`gameplay.currencies.${index}.abbreviation`, {
                      validate: (abbreviation) =>
                        abbreviation.trim().length > 0 || "A currency needs an abbreviation",
                    })}
                  />
                  <Input
                    type="number"
                    label="Value"
                    min={1}
                    step={1}
                    error={!!rowErrors?.[index]?.value}
                    {...register(`gameplay.currencies.${index}.value`, {
                      valueAsNumber: true,
                      validate: (value) =>
                        (Number.isInteger(value) && value >= 1) || "A value is a whole number of 1 or more",
                    })}
                  />
                </div>
                <Controller
                  control={control}
                  name={`gameplay.currencies.${index}.display`}
                  render={({ field: displayField }) => (
                    <label className="currencies-field__display text-s">
                      <input
                        type="radio"
                        name="display-currency"
                        checked={displayField.value === true}
                        onChange={() => pickDisplay(index)}
                      />
                      Prices are shown in this currency
                    </label>
                  )}
                />
                {[rowErrors?.[index]?.name, rowErrors?.[index]?.abbreviation, rowErrors?.[index]?.value]
                  .filter(Boolean)
                  .slice(0, 1)
                  .map((error) => (
                    <span key="error" className="currencies-field__error">
                      {error?.message}
                    </span>
                  ))}
              </SortableListRow>
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <Button
        type="button"
        variant="tertiary"
        size="s"
        onClick={() => append({ name: "", abbreviation: "", value: 1, display: false })}
        disabled={fields.length >= MAX_CURRENCIES}
      >
        + Add Currency
      </Button>
    </div>
  );
};
