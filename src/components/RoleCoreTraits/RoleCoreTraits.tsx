import React from "react";
import { ProficiencyCategory, RoleType } from "@mod20/types";

import { joinNames } from "../../utils/joinNames";
import { formatProficiencyGrant } from "../../utils/proficiencyUtils";
import { formatPrimaryAbilities } from "../../utils/roleUtils";
import "./RoleCoreTraits.scss";

// Proficiency rows, in the order 5e lists them
const PROFICIENCY_ROWS: Array<{ category: ProficiencyCategory; label: string }> = [
  { category: "skill", label: "Skill Proficiencies" },
  { category: "weapon", label: "Weapon Proficiencies" },
  { category: "armor", label: "Armor Training" },
  { category: "tool", label: "Tool Proficiencies" },
];

interface RoleCoreTraitsProps {
  id: string; // Page anchor
  title: string; // e.g. "Core Fighter Traits"
  role: RoleType;
}

/**
 * A role's core traits as a table: primary ability, hit point die, saving
 * throws and proficiency grants by category. Empty rows are left out.
 */
export const RoleCoreTraits: React.FC<RoleCoreTraitsProps> = ({ id, title, role }) => {
  const rows: Array<{ label: string; value: string }> = [
    { label: "Primary Ability", value: formatPrimaryAbilities(role) },
    { label: "Hit Point Die", value: `D${role.hitDie} per ${role.name} level` },
    {
      label: "Saving Throw Proficiencies",
      value: joinNames(role.savingThrows.map((ability) => ability.name), "and"),
    },
    ...PROFICIENCY_ROWS.map(({ category, label }) => ({
      label,
      value: role.proficiencies
        .filter((grant) => grant.category === category)
        .map(formatProficiencyGrant)
        .join("; "),
    })),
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
