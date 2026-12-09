import React from "react";
import { ProficiencyCategory, ProficiencyOptionType } from "@mod20/types";

import Button from "../Button/Button";
import Checkbox from "../Checkbox/Checkbox";
import Input from "../Input/Input";
import Label from "../Label/Label";
import Select from "../Select/Select";
import {
  EMPTY_PROFICIENCY_GRANT,
  ProficiencyGrantFormData,
} from "../../types/adminTypes";
import {
  PROFICIENCY_CATEGORIES,
  PROFICIENCY_CATEGORY_META,
} from "../../utils/proficiencyUtils";
import "./ProficiencyGrantsField.scss";

interface ProficiencyGrantsFieldProps {
  id: string; // Unique prefix for input ids
  value: ProficiencyGrantFormData[];
  onChange: (grants: ProficiencyGrantFormData[]) => void;
  // What each category's grants can offer: the system's skills and lists
  optionsByCategory: Record<ProficiencyCategory, ProficiencyOptionType[]>;
}

const TYPE_OPTIONS = [
  { value: "fixed", label: "Grants all selected" },
  { value: "choice", label: "Player chooses" },
];

const CATEGORY_OPTIONS = PROFICIENCY_CATEGORIES.map((category) => ({
  value: category,
  label: PROFICIENCY_CATEGORY_META[category].label,
}));

/**
 * Edits a list of proficiency grants. Each grant is over one category (skill,
 * weapon, armor, tool) and either grants every selected option, or lets the
 * player choose a number of them (none selected = any of the category).
 * A controlled field, for use with react-hook-form's Controller.
 */
export const ProficiencyGrantsField: React.FC<ProficiencyGrantsFieldProps> = ({
  id,
  value,
  onChange,
  optionsByCategory,
}) => {
  const update = (index: number, changes: Partial<ProficiencyGrantFormData>) =>
    onChange(value.map((grant, i) => (i === index ? { ...grant, ...changes } : grant)));

  return (
    <div className="proficiency-grants-field">
      <Label description="Proficiencies this grants, such as one skill of the player's choice.">
        Proficiencies
      </Label>

      {value.map((grant, index) => {
        const options = optionsByCategory[grant.category];
        const rowId = `${id}-grant-${index}`;
        return (
          <div key={rowId} className="proficiency-grants-field__grant">
            <div className="proficiency-grants-field__inputs">
              <Select
                id={`${rowId}-category`}
                label="Category"
                options={CATEGORY_OPTIONS}
                value={grant.category}
                // Options belong to a category, so changing it clears them
                onChange={(event) =>
                  update(index, {
                    category: event.target.value as ProficiencyCategory,
                    options: [],
                  })
                }
              />
              <Select
                id={`${rowId}-type`}
                label="Grant"
                options={TYPE_OPTIONS}
                value={grant.type}
                onChange={(event) =>
                  update(index, {
                    type: event.target.value as ProficiencyGrantFormData["type"],
                  })
                }
              />
              {grant.type === "choice" && (
                <Input
                  id={`${rowId}-count`}
                  type="number"
                  label="How many"
                  min={1}
                  value={grant.count}
                  onChange={(event) => update(index, { count: event.target.value })}
                />
              )}
            </div>

            <p className="proficiency-grants-field__hint">
              {grant.type === "choice"
                ? `Choose from the selected options, or leave all unselected for any ${PROFICIENCY_CATEGORY_META[grant.category].one}.`
                : "Every selected option is granted."}
            </p>
            {options.length === 0 ? (
              <p className="proficiency-grants-field__hint">
                This system has no {PROFICIENCY_CATEGORY_META[grant.category].many} yet.
              </p>
            ) : (
              <div className="proficiency-grants-field__options">
                {options.map((option) => (
                  <Checkbox
                    key={option.id}
                    id={`${rowId}-option-${option.id}`}
                    label={option.name}
                    checked={grant.options.includes(option.id)}
                    onChange={(event) =>
                      update(index, {
                        options: event.target.checked
                          ? [...grant.options, option.id]
                          : grant.options.filter((optionId) => optionId !== option.id),
                      })
                    }
                  />
                ))}
              </div>
            )}

            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => onChange(value.filter((_, i) => i !== index))}
            >
              Remove Proficiency
            </Button>
          </div>
        );
      })}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onChange([...value, EMPTY_PROFICIENCY_GRANT])}
      >
        + Add Proficiency
      </Button>
    </div>
  );
};
