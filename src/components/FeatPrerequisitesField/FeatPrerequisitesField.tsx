import React from "react";
import { AbilityType, FeatSummary, PrimaryAbilityMode, SystemListItemType } from "@mod20/types";

import Checkbox from "../Checkbox/Checkbox";
import { CheckboxGroup } from "../CheckboxGroup";
import FormRow from "../FormRow/FormRow";
import Input from "../Input/Input";
import Label from "../Label/Label";
import Select from "../Select/Select";
import {
  FeatPrerequisitesFormData,
  MAX_ABILITY_SCORE_MINIMUM,
  PREREQUISITE_FEATURE_MAX_LENGTH,
  PREREQUISITE_TEXT_MAX_LENGTH,
} from "../../types/featForm";
import "./FeatPrerequisitesField.scss";

interface FeatPrerequisitesFieldProps {
  id: string; // Unique prefix for input ids
  value: FeatPrerequisitesFormData;
  onChange: (value: FeatPrerequisitesFormData) => void;
  maxLevel: number;
  abilities: AbilityType[]; // The system's abilities
  feats: FeatSummary[]; // The system's other feats
  // The weapon, armor and tool proficiency lists, by heading
  proficiencyLists: Array<{ label: string; items: SystemListItemType[] }>;
}

const MODE_OPTIONS: Array<{ value: PrimaryAbilityMode; label: string }> = [
  { value: "any", label: "Any of them (Strength or Dexterity 13+)" },
  { value: "all", label: "All of them (Intelligence and Wisdom 13+)" },
];

/**
 * Edits what a character needs to take a feat. Every part is optional and
 * every part set must hold: a level, minimum ability scores, other feats,
 * proficiencies, a feature and any other text.
 */
export const FeatPrerequisitesField: React.FC<FeatPrerequisitesFieldProps> = ({
  id,
  value,
  onChange,
  maxLevel,
  abilities,
  feats,
  proficiencyLists,
}) => {
  const update = (changes: Partial<FeatPrerequisitesFormData>) => onChange({ ...value, ...changes });
  const updateScores = (changes: Partial<FeatPrerequisitesFormData["abilityScores"]>) =>
    update({ abilityScores: { ...value.abilityScores, ...changes } });

  return (
    <div className="feat-prerequisites-field">
      <Label description="Leave everything empty for a feat anyone can take. Every part set must hold.">
        Prerequisites
      </Label>
      <div className="feat-prerequisites-field__block">
        <FormRow>
          <Input
            type="number"
            label="Minimum Level"
            description="Empty for none"
            min={1}
            max={maxLevel}
            value={value.minLevel}
            onChange={(event) => update({ minLevel: event.target.value })}
          />
          <Input
            type="text"
            label="Feature"
            description='E.g. "Spellcasting or Pact Magic feature"'
            maxLength={PREREQUISITE_FEATURE_MAX_LENGTH}
            value={value.feature}
            onChange={(event) => update({ feature: event.target.value })}
          />
        </FormRow>

        <Checkbox
          id={`${id}-ability-scores`}
          label="Needs minimum ability scores"
          checked={value.hasAbilityScores}
          onChange={(event) => update({ hasAbilityScores: event.target.checked })}
        />
        {value.hasAbilityScores && (
          <>
            <CheckboxGroup
              id={`${id}-abilities`}
              options={abilities.map((ability) => ({ value: ability.id, label: ability.name }))}
              value={value.abilityScores.abilities}
              onChange={(selected) => updateScores({ abilities: selected })}
            />
            <FormRow>
              <Select
                id={`${id}-mode`}
                label="Needs"
                options={MODE_OPTIONS}
                value={value.abilityScores.mode}
                onChange={(event) => updateScores({ mode: event.target.value as PrimaryAbilityMode })}
              />
              <Input
                type="number"
                label="Minimum Score"
                min={1}
                max={MAX_ABILITY_SCORE_MINIMUM}
                value={value.abilityScores.minimum}
                onChange={(event) => updateScores({ minimum: event.target.value })}
              />
            </FormRow>
          </>
        )}

        {feats.length > 0 && (
          <>
            <Label description="Every feat checked is needed.">Feats</Label>
            <CheckboxGroup
              id={`${id}-feats`}
              options={feats.map((feat) => ({ value: feat.id, label: feat.name }))}
              value={value.feats}
              onChange={(selected) => update({ feats: selected })}
            />
          </>
        )}

        <Label description='Every proficiency checked is needed ("Medium Armor training").'>Proficiencies</Label>
        {proficiencyLists.map((list) => {
          const ids = list.items.map((item) => item.id);
          return (
            <div key={list.label} className="feat-prerequisites-field__list">
              <span className="text-s--bold">{list.label}</span>
              <CheckboxGroup
                id={`${id}-${list.label}`}
                options={list.items.map((item) => ({ value: item.id, label: item.name }))}
                value={value.proficiencies.filter((itemId) => ids.includes(itemId))}
                onChange={(selected) =>
                  update({
                    proficiencies: [...value.proficiencies.filter((itemId) => !ids.includes(itemId)), ...selected],
                  })
                }
              />
            </div>
          );
        })}

        <Input
          type="text"
          label="Other"
          description="Anything else, as text"
          maxLength={PREREQUISITE_TEXT_MAX_LENGTH}
          value={value.text}
          onChange={(event) => update({ text: event.target.value })}
        />
      </div>
    </div>
  );
};
