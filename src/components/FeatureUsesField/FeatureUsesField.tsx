import React from "react";
import { AbilityType, RoleColumn, TraitRecharge } from "@mod20/types";

import Checkbox from "../Checkbox/Checkbox";
import Label from "../Label/Label";
import Select from "../Select/Select";
import { ScalingAmountField } from "../ScalingAmountField";
import {
  EMPTY_FEATURE_USES,
  FeatureUsesFormData,
} from "../../types/adminTypes";
import { RECHARGE_LABELS } from "../../utils/featureUtils";
import "./FeatureUsesField.scss";

interface FeatureUsesFieldProps {
  id: string; // Unique prefix for input ids
  value: FeatureUsesFormData | null; // null: unlimited
  onChange: (uses: FeatureUsesFormData | null) => void;
  abilities: AbilityType[];
  columns: RoleColumn[];
}

const RECHARGE_OPTIONS = (Object.keys(RECHARGE_LABELS) as TraitRecharge[]).map(
  (recharge) => ({ value: recharge, label: RECHARGE_LABELS[recharge] }),
);

/**
 * Edits a feature's uses: whether it has limited uses, how many (a scaling
 * amount), the rest that restores them, and for long rest features an
 * optional number regained on a short rest.
 */
export const FeatureUsesField: React.FC<FeatureUsesFieldProps> = ({
  id,
  value,
  onChange,
  abilities,
  columns,
}) => {
  const update = (changes: Partial<FeatureUsesFormData>) =>
    value && onChange({ ...value, ...changes });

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
              options={RECHARGE_OPTIONS}
              value={value.recharge}
              onChange={(event) =>
                update({ recharge: event.target.value as TraitRecharge })
              }
            />
          </div>
          {value.recharge === "longRest" && (
            <>
              <Checkbox
                id={`${id}-short-rest`}
                label="Regain some uses on a Short Rest"
                checked={value.hasShortRestRegain}
                onChange={(event) =>
                  update({ hasShortRestRegain: event.target.checked })
                }
              />
              {value.hasShortRestRegain && (
                <ScalingAmountField
                  id={`${id}-regain`}
                  label="Regained on a Short Rest"
                  value={value.shortRestRegain}
                  onChange={(shortRestRegain) => update({ shortRestRegain })}
                  abilities={abilities}
                  columns={columns}
                />
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
