import React from "react";
import { LabelledEntity, ProficiencyCategory, RoleType, SystemType } from "@mod20/types";

import { joinNames } from "../../utils/joinNames";
import { formatProficiencyGrant } from "../../utils/proficiencyUtils";
import { formatPrimaryAbilities } from "../../utils/roleUtils";
import { hitPointsText } from "../../utils/hitPointsText";
import { getLabel } from "../../utils/systemLabels";
import { StartingEquipmentText } from "../StartingEquipmentText";
import "./RoleCoreTraits.scss";

// Proficiency rows, in the order 5e lists them; skills by the system's word
const PROFICIENCY_ROWS: Array<{ category: ProficiencyCategory; label: string; entity?: LabelledEntity }> = [
  { category: "skill", label: "Proficiencies", entity: "skill" },
  { category: "weapon", label: "Weapon Proficiencies" },
  { category: "armor", label: "Armor Training" },
  { category: "tool", label: "Tool Proficiencies" },
];

interface RoleCoreTraitsProps {
  id: string; // Page anchor
  title: string; // e.g. "Core Fighter Traits"
  role: RoleType;
  systemSlug: string; // For item links
  // Its words (labels), hit point rules and money
  system: Pick<SystemType, "labels" | "gameplay">;
}

/**
 * A role's core traits as a table: primary ability, hit point die, saving
 * throws, proficiency grants by category and starting equipment. Empty rows
 * are left out.
 */
export const RoleCoreTraits: React.FC<RoleCoreTraitsProps> = ({ id, title, role, systemSlug, system }) => {
  const { gameplay } = system;
  const hitPoints = hitPointsText(role, system);
  const rows: Array<{ label: string; value: React.ReactNode }> = [
    { label: `Primary ${getLabel(system, "ability")}`, value: formatPrimaryAbilities(role) },
    { label: hitPoints.dieLabel, value: hitPoints.die },
    {
      label: `${getLabel(system, "savingThrow")} Proficiencies`,
      value: joinNames(role.savingThrows.map((ability) => ability.name), "and"),
    },
    ...PROFICIENCY_ROWS.map(({ category, label, entity }) => ({
      label: entity ? `${getLabel(system, entity)} ${label}` : label,
      value: role.proficiencies
        .filter((grant) => grant.category === category)
        .map(formatProficiencyGrant)
        .join("; "),
    })),
    {
      label: "Starting Equipment",
      value: role.startingEquipment && (
        <StartingEquipmentText
          startingEquipment={role.startingEquipment}
          systemSlug={systemSlug}
          gameplay={gameplay}
        />
      ),
    },
  ].filter((row) => row.value);

  return (
    <table id={id} className="role-core-traits">
      <caption className="role-core-traits__title heading-xs">{title}</caption>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label} className="role-core-traits__row">
            <th scope="row" className="role-core-traits__label text-s--bold">
              {row.label}
            </th>
            <td className="role-core-traits__value text-s">{row.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};
