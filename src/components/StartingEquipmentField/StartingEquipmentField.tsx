import React from "react";
import { EquipmentSummary, SystemCurrency } from "@mod20/types";
import { Button } from "@mds/ui";

import { EquipmentPicker } from "../EquipmentPicker";
import Input from "../Input/Input";
import Label from "../Label/Label";
import Select from "../Select/Select";
import {
  MAX_STARTING_EQUIPMENT_ITEMS,
  MAX_STARTING_EQUIPMENT_OPTIONS,
  MAX_STARTING_EQUIPMENT_QUANTITY,
  newStartingEquipmentOption,
  STARTING_EQUIPMENT_LABEL_MAX_LENGTH,
  STARTING_EQUIPMENT_NOTE_MAX_LENGTH,
  StartingEquipmentFormData,
  StartingEquipmentOptionFormData,
} from "../../types/startingEquipmentForm";
import "./StartingEquipmentField.scss";



interface StartingEquipmentFieldProps {
  value: StartingEquipmentFormData;
  onChange: (value: StartingEquipmentFormData) => void;
  items: EquipmentSummary[]; // The system's items
  currencies: SystemCurrency[];
  displayCurrency: string; // New options' money starts in it
  error?: string;
}

/**
 * Edits starting equipment: up to 4 options ("A", "B"), each with items
 * found by name and a quantity, and money, plus a note. Shared by roles and
 * (later) backgrounds.
 */
export const StartingEquipmentField: React.FC<StartingEquipmentFieldProps> = ({
  value,
  onChange,
  items,
  currencies,
  displayCurrency,
  error,
}) => {
  const itemName = (id: string) => items.find((item) => item.id === id)?.name ?? "Unknown item";
  const currencyOptions = currencies.map((currency) => ({ value: currency.id, label: currency.abbreviation }));

  const updateOption = (index: number, changes: Partial<StartingEquipmentOptionFormData>) =>
    onChange({
      ...value,
      options: value.options.map((option, other) => (other === index ? { ...option, ...changes } : option)),
    });
  const removeOption = (index: number) =>
    onChange({ ...value, options: value.options.filter((_, other) => other !== index) });
  const addOption = () =>
    onChange({
      ...value,
      options: [
        ...value.options,
        newStartingEquipmentOption(
          value.options.map((option) => option.label),
          displayCurrency,
        ),
      ],
    });

  return (
    <div className="starting-equipment-field">
      <Label description='Options to choose from, such as "(A) Chain Mail and 4 GP; or (B) 155 GP". None means no starting equipment.'>
        Starting Equipment
      </Label>

      {value.options.map((option, index) => (
        <div key={option.key} className="starting-equipment-field__option">
          <div className="starting-equipment-field__header">
            <Input
              type="text"
              label="Label"
              placeholder="A"
              maxLength={STARTING_EQUIPMENT_LABEL_MAX_LENGTH}
              containerClassName="starting-equipment-field__label"
              value={option.label}
              onChange={(event) => updateOption(index, { label: event.target.value })}
            />
            <Input
              type="number"
              label="Money"
              description="Empty for none"
              min={1}
              step={1}
              value={option.moneyAmount}
              onChange={(event) => updateOption(index, { moneyAmount: event.target.value })}
            />
            <Select
              id={`starting-equipment-currency-${option.key}`}
              label="Currency"
              options={currencyOptions}
              value={option.moneyCurrency}
              onChange={(event) => updateOption(index, { moneyCurrency: event.target.value })}
            />
          </div>

          {option.items.length > 0 && (
            <ul className="starting-equipment-field__items">
              {option.items.map((entry, itemIndex) => (
                <li key={entry.item} className="starting-equipment-field__item">
                  <span className="starting-equipment-field__item-name text-m">{itemName(entry.item)}</span>
                  <Input
                    type="number"
                    aria-label={`${itemName(entry.item)} quantity`}
                    min={1}
                    max={MAX_STARTING_EQUIPMENT_QUANTITY}
                    containerClassName="starting-equipment-field__quantity"
                    value={entry.quantity}
                    onChange={(event) =>
                      updateOption(index, {
                        items: option.items.map((other, otherIndex) =>
                          otherIndex === itemIndex ? { ...other, quantity: event.target.value } : other,
                        ),
                      })
                    }
                  />
                  <Button
                    type="button"
                    variant="tertiary"
                    size="s"
                    onClick={() =>
                      updateOption(index, { items: option.items.filter((_, otherIndex) => otherIndex !== itemIndex) })
                    }
                  >
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {option.items.length < MAX_STARTING_EQUIPMENT_ITEMS && (
            <EquipmentPicker
              items={items}
              excludeIds={option.items.map((entry) => entry.item)}
              placeholder={`Find an item for option ${option.label.trim() || index + 1}`}
              onPick={(item) => updateOption(index, { items: [...option.items, { item: item.id, quantity: "1" }] })}
            />
          )}

          <Button type="button" variant="tertiary" size="s" onClick={() => removeOption(index)}>
            Remove option
          </Button>
        </div>
      ))}

      <Button
        type="button"
        variant="tertiary"
        size="s"
        onClick={addOption}
        disabled={value.options.length >= MAX_STARTING_EQUIPMENT_OPTIONS}
      >
        + Add Option
      </Button>

      {value.options.length > 0 && (
        <Input
          type="text"
          label="Note (Optional)"
          placeholder="Shown after the options"
          maxLength={STARTING_EQUIPMENT_NOTE_MAX_LENGTH}
          value={value.note}
          onChange={(event) => onChange({ ...value, note: event.target.value })}
        />
      )}

      {error && <span className="starting-equipment-field__error">{error}</span>}
    </div>
  );
};
