import React from "react";

import { Button } from "@mds/ui";
import Checkbox from "../Checkbox/Checkbox";
import Input from "../Input/Input";
import Label from "../Label/Label";
import {
  ABBREVIATION_MAX_LENGTH,
  ITEM_NAME_MAX_LENGTH,
  MAX_COMPONENTS,
  PowerComponentFormData,
} from "../../types/powerSystemForm";
import { newDraftKey } from "../../utils/draftKey";
import "./PowerComponentsField.scss";

interface PowerComponentsFieldProps {
  value: PowerComponentFormData[];
  onChange: (components: PowerComponentFormData[]) => void;
  powerLabel: string; // What the power system calls a power ("Spell")
}

const FLAGS: Array<{ field: "hasDetails" | "hasCost" | "canBeConsumed"; label: string }> = [
  { field: "hasDetails", label: "Has details" },
  { field: "hasCost", label: "Can have a cost" },
  { field: "canBeConsumed", label: "Can be consumed" },
];

/**
 * Edits the components a power can need (5e: Verbal V, Somatic S, Material
 * M): a name, an abbreviation, and whether a power gives details for it,
 * a cost, and consumes it. A controlled field, for use with Controller.
 */
export const PowerComponentsField: React.FC<PowerComponentsFieldProps> = ({ value, onChange, powerLabel }) => {
  const update = (index: number, changes: Partial<PowerComponentFormData>) =>
    onChange(value.map((component, i) => (i === index ? { ...component, ...changes } : component)));

  return (
    <div className="power-components-field">
      <Label description={`What casting a ${powerLabel.toLowerCase()} can need, such as Verbal, Somatic and Material.`}>
        Components
      </Label>
      {value.map((component, index) => (
        <div key={component.key} className="power-components-field__item">
          <Input
            type="text"
            label="Name"
            maxLength={ITEM_NAME_MAX_LENGTH}
            value={component.name}
            onChange={(event) => update(index, { name: event.target.value })}
          />
          <Input
            type="text"
            label="Abbreviation"
            containerClassName="power-components-field__abbreviation"
            maxLength={ABBREVIATION_MAX_LENGTH}
            value={component.abbreviation}
            onChange={(event) => update(index, { abbreviation: event.target.value })}
          />
          {FLAGS.map(({ field, label }) => (
            <Checkbox
              key={field}
              id={`component-${component.key}-${field}`}
              label={label}
              checked={component[field]}
              onChange={(event) => update(index, { [field]: event.target.checked })}
            />
          ))}
          <Button type="button" variant="danger" size="s" onClick={() => onChange(value.filter((_, i) => i !== index))}>
            Remove
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="secondary"
        size="s"
        disabled={value.length >= MAX_COMPONENTS}
        onClick={() =>
          onChange([
            ...value,
            { key: newDraftKey(), name: "", abbreviation: "", hasDetails: false, hasCost: false, canBeConsumed: false },
          ])
        }
      >
        + Add Component
      </Button>
    </div>
  );
};
