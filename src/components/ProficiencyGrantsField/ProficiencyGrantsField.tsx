import React from "react";
import { ProficiencyCategory } from "@mod20/types";

import { Button } from "@mds/ui";
import Checkbox from "../Checkbox/Checkbox";
import Input from "../Input/Input";
import Label from "../Label/Label";
import Select from "../Select/Select";
import type { ProficiencySources } from "../../hooks/useProficiencySources";
import {
  EMPTY_PROFICIENCY_GRANT,
  ProficiencyGrantFormData,
} from "../../types/adminTypes";
import {
  allowsExpertise,
  GROUP_CATEGORIES,
  PROFICIENCY_CATEGORIES,
  PROFICIENCY_CATEGORY_META,
} from "../../utils/proficiencyUtils";
import "./ProficiencyGrantsField.scss";

interface ProficiencyGrantsFieldProps {
  id: string; // Unique prefix for input ids
  value: ProficiencyGrantFormData[];
  onChange: (grants: ProficiencyGrantFormData[]) => void;
  // What grants can offer: the system's skills, languages, lists and groups
  sources: ProficiencySources;
  // The categories grants can be over; all by default. With one, no category
  // select is shown (starting languages: languages only).
  categories?: ProficiencyCategory[];
  label?: string;
  description?: string;
  addLabel?: string;
}

const TYPE_OPTIONS = [
  { value: "fixed", label: "Grants all selected" },
  { value: "choice", label: "Player chooses" },
];

/**
 * The hint under a grant's inputs: what the player gets
 */
const grantHint = (grant: ProficiencyGrantFormData, groupName?: string): string => {
  const { one, many } = PROFICIENCY_CATEGORY_META[grant.category];
  if (grant.type === "fixed") {
    return grant.expertise
      ? "Expertise in every selected option."
      : "Every selected option is granted.";
  }
  if (groupName) {
    return GROUP_CATEGORIES[grant.category]?.describes
      ? `The player chooses from the ${groupName} ${many}.`
      : `The player chooses from the ${groupName}.`;
  }
  return grant.expertise
    ? `Choose from the selected options, or leave all unselected for any ${one} the character is proficient in.`
    : `Choose from the selected options, or leave all unselected for any ${one}.`;
};

/**
 * Edits a list of proficiency grants. Each grant is over one category (skill,
 * weapon, armor, tool, language) and either grants every selected option, or
 * lets the player choose a number of them (none selected = any of the
 * category). A tool choice can offer a tool group instead ("Choose 3 Musical
 * Instruments"), a language choice a language category ("Choose 2 Standard
 * languages"), and skill and tool grants can give expertise.
 * A controlled field, for use with react-hook-form's Controller.
 */
export const ProficiencyGrantsField: React.FC<ProficiencyGrantsFieldProps> = ({
  id,
  value,
  onChange,
  sources: { optionsByCategory, groupsByCategory },
  categories = PROFICIENCY_CATEGORIES,
  label = "Proficiencies",
  description = "Proficiencies this grants, such as one skill of the player's choice.",
  addLabel = "+ Add Proficiency",
}) => {
  const update = (index: number, changes: Partial<ProficiencyGrantFormData>) =>
    onChange(value.map((grant, i) => (i === index ? { ...grant, ...changes } : grant)));

  const categoryOptions = categories.map((category) => ({
    value: category,
    label: PROFICIENCY_CATEGORY_META[category].label,
  }));

  return (
    <div className="proficiency-grants-field">
      <Label description={description}>{label}</Label>

      {value.map((grant, index) => {
        const options = optionsByCategory[grant.category];
        const rowId = `${id}-grant-${index}`;
        const groupCategory = GROUP_CATEGORIES[grant.category];
        const groups = (grant.type === "choice" && groupsByCategory[grant.category]) || [];
        const group = groups.find((item) => item.id === grant.group);
        const { many } = PROFICIENCY_CATEGORY_META[grant.category];
        const groupOptions = [
          { value: "", label: `Selected ${many}` },
          ...groups.map((item) => ({
            value: item.id,
            label: groupCategory?.describes ? `Any ${item.name} ${many}` : `Any ${item.name}`,
          })),
        ];
        return (
          <div key={rowId} className="proficiency-grants-field__grant">
            <div className="proficiency-grants-field__inputs">
              {categories.length > 1 && (
                <Select
                  id={`${rowId}-category`}
                  label="Category"
                  options={categoryOptions}
                  value={grant.category}
                  // Options and groups belong to a category, so changing it clears them
                  onChange={(event) => {
                    const category = event.target.value as ProficiencyCategory;
                    update(index, {
                      category,
                      options: [],
                      group: "",
                      expertise: grant.expertise && allowsExpertise(category),
                    });
                  }}
                />
              )}
              <Select
                id={`${rowId}-type`}
                label="Grant"
                options={TYPE_OPTIONS}
                value={grant.type}
                // Only choices offer a group
                onChange={(event) =>
                  update(index, {
                    type: event.target.value as ProficiencyGrantFormData["type"],
                    group: "",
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
              {groups.length > 0 && (
                <Select
                  id={`${rowId}-group`}
                  label="From"
                  options={groupOptions}
                  value={grant.group}
                  // A group is offered instead of options
                  onChange={(event) =>
                    update(index, { group: event.target.value, options: [] })
                  }
                />
              )}
            </div>

            {allowsExpertise(grant.category) && (
              <Checkbox
                id={`${rowId}-expertise`}
                label="Expertise"
                checked={grant.expertise}
                onChange={(event) => update(index, { expertise: event.target.checked })}
              />
            )}

            <p className="proficiency-grants-field__hint">{grantHint(grant, group?.name)}</p>
            {group ? null : options.length === 0 ? (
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
              size="s"
              onClick={() => onChange(value.filter((_, i) => i !== index))}
            >
              Remove Proficiency
            </Button>
          </div>
        );
      })}

      <Button
        type="button"
        variant="tertiary"
        size="s"
        onClick={() => onChange([...value, { ...EMPTY_PROFICIENCY_GRANT, category: categories[0] }])}
      >
        {addLabel}
      </Button>
    </div>
  );
};
