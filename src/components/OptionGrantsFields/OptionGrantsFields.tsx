import React, { useState } from "react";
import { AbilityType, RoleColumn } from "@mod20/types";

import type { ProficiencySources } from "../../hooks/useProficiencySources";
import { OptionGrantsFormData } from "../../types/adminTypes";
import { FeatGrantsField } from "../FeatGrantsField";
import { PowerGrantsField } from "../PowerGrantsField";
import { ProficiencyGrantsField } from "../ProficiencyGrantsField";
import "./OptionGrantsFields.scss";

interface OptionGrantsFieldsProps {
  id: string; // Unique prefix for input ids
  value: OptionGrantsFormData;
  onChange: (grants: OptionGrantsFormData) => void;
  proficiencySources: ProficiencySources;
  systemSlug: string; // Feats and powers come from the system
  abilities: AbilityType[];
  columns: RoleColumn[]; // Column counts (none for races)
  maxLevel: number;
}

/**
 * What picking a choice option grants: proficiencies, feats and powers, with
 * the same fields as a feature. Collapsed while it grants nothing.
 */
export const OptionGrantsFields: React.FC<OptionGrantsFieldsProps> = ({
  id,
  value,
  onChange,
  proficiencySources,
  systemSlug,
  abilities,
  columns,
  maxLevel,
}) => {
  const count = value.proficiencies.length + value.featGrants.length + value.powerGrants.length;
  // Open from the start only when the option already grants something
  const [open, setOpen] = useState(count > 0);

  return (
    <details
      className="option-grants-fields"
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary className="option-grants-fields__summary text-s--bold">
        Grants{count > 0 ? ` (${count})` : ""}
      </summary>
      <div className="option-grants-fields__body">
        <ProficiencyGrantsField
          id={`${id}-proficiencies`}
          value={value.proficiencies}
          onChange={(proficiencies) => onChange({ ...value, proficiencies })}
          sources={proficiencySources}
        />
        <FeatGrantsField
          id={`${id}-feats`}
          systemSlug={systemSlug}
          value={value.featGrants}
          onChange={(featGrants) => onChange({ ...value, featGrants })}
          abilities={abilities}
          columns={columns}
        />
        <PowerGrantsField
          id={`${id}-powers`}
          systemSlug={systemSlug}
          value={value.powerGrants}
          onChange={(powerGrants) => onChange({ ...value, powerGrants })}
          abilities={abilities}
          columns={columns}
          maxLevel={maxLevel}
        />
      </div>
    </details>
  );
};
