import React from "react";

import Checkbox from "../Checkbox/Checkbox";
import "./CheckboxGroup.scss";

export interface CheckboxGroupOption {
  value: string;
  label: string;
}

interface CheckboxGroupProps {
  id: string; // Unique prefix for the checkbox ids
  options: CheckboxGroupOption[];
  // Selected values, in the order they were picked
  value: string[];
  onChange: (value: string[]) => void;
  // At most this many; the other options disable once reached
  max?: number;
}

/**
 * A multi-select as a grid of checkboxes. A controlled field, for use with
 * react-hook-form's Controller.
 */
export const CheckboxGroup: React.FC<CheckboxGroupProps> = ({
  id,
  options,
  value,
  onChange,
  max,
}) => (
  <div className="checkbox-group">
    {options.map((option) => {
      const checked = value.includes(option.value);
      return (
        <Checkbox
          key={option.value}
          id={`${id}-${option.value}`}
          label={option.label}
          checked={checked}
          disabled={!checked && max !== undefined && value.length >= max}
          onChange={(event) =>
            onChange(
              event.target.checked
                ? [...value, option.value]
                : value.filter((selected) => selected !== option.value),
            )
          }
        />
      );
    })}
  </div>
);
