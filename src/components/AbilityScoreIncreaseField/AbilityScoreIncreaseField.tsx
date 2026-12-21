import React from "react";
import { AbilityType } from "@mod20/types";

import Checkbox from "../Checkbox/Checkbox";
import { CheckboxGroup } from "../CheckboxGroup";
import FormRow from "../FormRow/FormRow";
import Input from "../Input/Input";
import Label from "../Label/Label";
import {
  AbilityScoreIncreaseFormData,
  DEFAULT_ABILITY_SCORE_INCREASE,
  MAX_ABILITY_SCORE_POINTS,
  MAX_SCORE_MAXIMUM,
  validateAbilityScoreIncrease,
} from "../../types/featForm";
import { formatAbilityScoreIncrease } from "../../utils/abilityScoreIncrease";
import "./AbilityScoreIncreaseField.scss";

interface AbilityScoreIncreaseFieldProps {
  id: string; // Unique prefix for input ids
  value: AbilityScoreIncreaseFormData | null; // null: none
  onChange: (value: AbilityScoreIncreaseFormData | null) => void;
  abilities: AbilityType[]; // The system's abilities
  // What turning it on starts with (the 5e feat increase by default)
  initialValue?: AbilityScoreIncreaseFormData;
}

/**
 * Edits an ability score increase (feats, backgrounds): the abilities the
 * points can go to (none = any), the points, the most one ability can gain
 * and the score maximum, with a live preview of the 5e text
 */
export const AbilityScoreIncreaseField: React.FC<AbilityScoreIncreaseFieldProps> = ({
  id,
  value,
  onChange,
  abilities,
  initialValue = DEFAULT_ABILITY_SCORE_INCREASE,
}) => {
  const update = (changes: Partial<AbilityScoreIncreaseFormData>) => value && onChange({ ...value, ...changes });
  const problem = value ? validateAbilityScoreIncrease(value) : true;

  return (
    <div className="ability-score-increase-field">
      <Label description="Points the character adds to ability scores.">Ability Score Increase</Label>
      <Checkbox
        id={`${id}-enabled`}
        label="Increases ability scores"
        checked={value !== null}
        onChange={(event) => onChange(event.target.checked ? initialValue : null)}
      />
      {value && (
        <div className="ability-score-increase-field__block">
          <Label description="None checked means any ability.">Abilities</Label>
          <CheckboxGroup
            id={`${id}-abilities`}
            options={abilities.map((ability) => ({ value: ability.id, label: ability.name }))}
            value={value.abilities}
            onChange={(selected) => update({ abilities: selected })}
          />
          <FormRow columns={3}>
            <Input
              type="number"
              label="Points"
              min={1}
              max={MAX_ABILITY_SCORE_POINTS}
              value={value.points}
              onChange={(event) => update({ points: event.target.value })}
            />
            <Input
              type="number"
              label="Most per Ability"
              min={1}
              value={value.maxPerAbility}
              onChange={(event) => update({ maxPerAbility: event.target.value })}
            />
            <Input
              type="number"
              label="Score Maximum"
              min={1}
              max={MAX_SCORE_MAXIMUM}
              value={value.scoreMaximum}
              onChange={(event) => update({ scoreMaximum: event.target.value })}
            />
          </FormRow>
          {problem === true ? (
            <p className="ability-score-increase-field__preview text-s">
              {formatAbilityScoreIncrease({
                abilities: abilities.filter((ability) => value.abilities.includes(ability.id)),
                points: Number(value.points),
                maxPerAbility: Number(value.maxPerAbility),
                scoreMaximum: Number(value.scoreMaximum),
              })}
            </p>
          ) : (
            <span className="ability-score-increase-field__error">{problem}</span>
          )}
        </div>
      )}
    </div>
  );
};
