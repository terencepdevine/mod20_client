import React from "react";
import { AbilityType, RoleColumn } from "@mod20/types";
import { Button } from "@mds/ui";

import { CheckboxGroup } from "../CheckboxGroup";
import Label from "../Label/Label";
import { ScalingAmountField } from "../ScalingAmountField";
import Select from "../Select/Select";
import { useFeats } from "../../hooks/useFeats";
import { useSystemList } from "../../hooks/useSystemList";
import { FeatGrantFormData, newFeatGrant } from "../../types/adminTypes";
import { MAX_FEAT_GRANTS } from "../../utils/featGrants";
import "./FeatGrantsField.scss";

interface FeatGrantsFieldProps {
  id: string; // Unique prefix for input ids
  systemSlug: string; // Feats and feat categories come from the system
  value: FeatGrantFormData[];
  onChange: (value: FeatGrantFormData[]) => void;
  abilities: AbilityType[]; // Ability modifier counts
  columns: RoleColumn[]; // Column counts (none for feats and race traits)
  excludeFeatSlug?: string; // The feat whose features these are, which can't grant itself
}

const TYPE_OPTIONS = [
  { value: "choice", label: "A choice of feats (Fighting Style, Epic Boon)" },
  { value: "fixed", label: "Specific feats (the Alert feat)" },
];

/**
 * Edits the feats a feature or race trait grants: specific feats, or a
 * choice of a number of feats from categories (optionally only some feats)
 */
export const FeatGrantsField: React.FC<FeatGrantsFieldProps> = ({
  id,
  systemSlug,
  value,
  onChange,
  abilities,
  columns,
  excludeFeatSlug,
}) => {
  const { data: allFeats = [] } = useFeats(systemSlug);
  const { data: categories = [] } = useSystemList(systemSlug, "feat-categories");
  const feats = allFeats.filter((feat) => feat.slug !== excludeFeatSlug);

  const update = (index: number, changes: Partial<FeatGrantFormData>) =>
    onChange(value.map((grant, other) => (other === index ? { ...grant, ...changes } : grant)));

  return (
    <div className="feat-grants-field">
      <Label description="Feats gained with this, such as a Fighting Style or an Origin feat.">Feat Grants</Label>
      {value.map((grant, index) => {
        // A choice can be narrowed to feats of its categories
        const choosable =
          grant.type === "choice" && grant.categories.length
            ? feats.filter((feat) => grant.categories.includes(feat.category.id))
            : feats;
        return (
          <div key={grant.key} className="feat-grants-field__grant">
            <Select
              id={`${id}-${grant.key}-type`}
              label="Grants"
              options={TYPE_OPTIONS}
              value={grant.type}
              onChange={(event) =>
                update(index, { type: event.target.value as FeatGrantFormData["type"], feats: [] })
              }
            />
            {grant.type === "choice" && (
              <>
                <ScalingAmountField
                  id={`${id}-${grant.key}-count`}
                  label="Number of feats"
                  value={grant.count}
                  onChange={(count) => update(index, { count })}
                  abilities={abilities}
                  columns={columns}
                />
                <Label>From categories</Label>
                <CheckboxGroup
                  id={`${id}-${grant.key}-categories`}
                  options={categories.map((category) => ({ value: category.id, label: category.name }))}
                  value={grant.categories}
                  onChange={(selected) =>
                    // Feats outside the new categories drop out
                    update(index, {
                      categories: selected,
                      feats: grant.feats.filter((featId) =>
                        feats.some((feat) => feat.id === featId && (!selected.length || selected.includes(feat.category.id))),
                      ),
                    })
                  }
                />
              </>
            )}
            {choosable.length > 0 && (
              <>
                <Label description={grant.type === "choice" ? "None checked means any feat of the categories." : undefined}>
                  {grant.type === "choice" ? "Only these feats" : "Feats"}
                </Label>
                <CheckboxGroup
                  id={`${id}-${grant.key}-feats`}
                  options={choosable.map((feat) => ({ value: feat.id, label: feat.name }))}
                  value={grant.feats}
                  onChange={(selected) => update(index, { feats: selected })}
                />
              </>
            )}
            <Button
              type="button"
              variant="tertiary"
              size="s"
              onClick={() => onChange(value.filter((_, other) => other !== index))}
            >
              Remove feat grant
            </Button>
          </div>
        );
      })}
      <Button
        type="button"
        variant="tertiary"
        size="s"
        onClick={() => onChange([...value, newFeatGrant()])}
        disabled={value.length >= MAX_FEAT_GRANTS}
      >
        + Add Feat Grant
      </Button>
    </div>
  );
};
