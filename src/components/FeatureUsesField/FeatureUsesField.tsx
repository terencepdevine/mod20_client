import React from "react";
import { AbilityType, RoleColumn } from "@mod20/types";

import Checkbox from "../Checkbox/Checkbox";
import Label from "../Label/Label";
import Select from "../Select/Select";
import { ScalingAmountField } from "../ScalingAmountField";
import { useRecharges } from "../../hooks/useRecharges";
import {
  EMPTY_FEATURE_USES,
  FeatureUsesFormData,
} from "../../types/adminTypes";
import "./FeatureUsesField.scss";

interface FeatureUsesFieldProps {
  id: string; // Unique prefix for input ids
  value: FeatureUsesFormData | null; // null: unlimited
  onChange: (uses: FeatureUsesFormData | null) => void;
  abilities: AbilityType[];
  columns: RoleColumn[];
}

/**
 * Edits a feature's uses: whether it has limited uses, how many (a scaling
 * amount), the recharge that restores them all (from the system's recharges
 * list), and optionally some uses restored by another recharge (Rage: 1 on
 * a Short Rest).
 */
export const FeatureUsesField: React.FC<FeatureUsesFieldProps> = ({
  id,
  value,
  onChange,
  abilities,
  columns,
}) => {
  const recharges = useRecharges();
  const update = (changes: Partial<FeatureUsesFormData>) =>
    value && onChange({ ...value, ...changes });
  const options = recharges.map((item) => ({ value: item.id, label: item.name }));

  return (
    <div className="feature-uses-field">
      <Label description="Leave unchecked for a feature that can be used at will.">
        Uses
      </Label>
      <Checkbox
        id={`${id}-limited`}
        label="Limited uses"
        checked={value !== null}
        onChange={(event) => onChange(event.target.checked ? EMPTY_FEATURE_USES : null)}
      />
      {value && (
        <div className="feature-uses-field__block">
          <div className="feature-uses-field__row">
            <ScalingAmountField
              id={`${id}-amount`}
              label="Number of uses"
              value={value.amount}
              onChange={(amount) => update({ amount })}
              abilities={abilities}
              columns={columns}
            />
            <Select
              id={`${id}-recharge`}
              label="All regained on a"
              placeholder="Choose a recharge"
              options={options}
              value={value.recharge}
              onChange={(event) => update({ recharge: event.target.value })}
            />
          </div>
          <Checkbox
            id={`${id}-partial`}
            label="Regain some uses on another recharge"
            checked={value.hasPartialRegain}
            onChange={(event) => update({ hasPartialRegain: event.target.checked })}
          />
          {value.hasPartialRegain && (
            <div className="feature-uses-field__row">
              <ScalingAmountField
                id={`${id}-regain`}
                label="Uses regained"
                value={value.partialRegain.amount}
                onChange={(amount) => update({ partialRegain: { ...value.partialRegain, amount } })}
                abilities={abilities}
                columns={columns}
              />
              <Select
                id={`${id}-regain-recharge`}
                label="On a"
                placeholder="Choose a recharge"
                options={options.filter((option) => option.value !== value.recharge)}
                value={value.partialRegain.recharge}
                onChange={(event) => update({ partialRegain: { ...value.partialRegain, recharge: event.target.value } })}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
